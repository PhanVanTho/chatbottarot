#!/usr/bin/env python3
"""
Optimize and verify 16:9 WebP tarot backdrop assets for Major Arcana cards.

Usage:
  python scripts/optimize_tarot_backdrops.py
  python scripts/optimize_tarot_backdrops.py --generate-major-fallback
  python scripts/optimize_tarot_backdrops.py --verify
"""

from __future__ import annotations

import argparse
import io
import json
import math
import random
import re
import sys
from pathlib import Path
from typing import Dict, List, Optional, Tuple

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

ROOT_DIR = Path(__file__).resolve().parent.parent
TAROT_DIR = ROOT_DIR / "Tarot_Deck"
RAW_DIR = TAROT_DIR / "backgrounds_raw"
OUT_DIR = TAROT_DIR / "backgrounds"
CARDS_DIR = TAROT_DIR / "cards"
JSON_PATH = TAROT_DIR / "tarot-images.json"

TARGET_WIDTH = 1280
TARGET_HEIGHT = 720
TARGET_SIZE = (TARGET_WIDTH, TARGET_HEIGHT)
MAX_BYTES = 204_800  # 200 KB exact limit
QUALITY_STEPS = (85, 75, 65, 55, 45, 35)
RAW_EXTENSIONS = (".png", ".jpg", ".jpeg", ".webp")

ELEMENT_PALETTES: Dict[str, Tuple[Tuple[int, int, int], Tuple[int, int, int], Tuple[int, int, int]]] = {
    "fire": ((26, 10, 14), (185, 68, 16), (245, 178, 52)),
    "water": ((8, 16, 36), (14, 116, 144), (96, 165, 250)),
    "air": ((15, 16, 40), (79, 70, 229), (148, 197, 232)),
    "earth": ((10, 24, 20), (21, 128, 92), (217, 152, 56)),
    "spirit": ((16, 10, 32), (109, 40, 217), (218, 165, 92)),
}

FIRE_MAJOR = ("sun", "strength", "chariot", "emperor", "judgement", "temperance")
WATER_MAJOR = ("moon", "high priestess", "hanged man", "death", "star", "lovers")
AIR_MAJOR = ("fool", "magician", "justice", "hermit", "tower", "wheel")
EARTH_MAJOR = ("empress", "hierophant", "devil", "world")


def slugify_major_card(number: str | int, name: str) -> str:
    """Return canonical filename slug like '00-the-fool'."""
    idx = int(str(number).strip())
    clean_name = re.sub(r"[^a-z0-9]+", "-", name.strip().lower()).strip("-")
    return f"{idx:02d}-{clean_name}"


def resolve_major_element(card: dict) -> str:
    """Classify a Major Arcana card into fire/water/air/earth/spirit."""
    name = str(card.get("name", "")).lower()
    elemental = str(card.get("Elemental", "")).lower()
    if "fire" in elemental or any(k in name for k in FIRE_MAJOR):
        return "fire"
    if "water" in elemental or any(k in name for k in WATER_MAJOR):
        return "water"
    if "air" in elemental or any(k in name for k in AIR_MAJOR):
        return "air"
    if "earth" in elemental or any(k in name for k in EARTH_MAJOR):
        return "earth"
    return "spirit"


def load_major_cards(data: dict) -> List[dict]:
    """Return sorted Major Arcana cards (22 items)."""
    majors = [c for c in data.get("cards", []) if c.get("arcana") == "Major Arcana"]
    majors.sort(key=lambda c: int(str(c.get("number", 0))))
    return majors


def find_raw_source(slug: str, card: dict) -> Optional[Path]:
    """Locate matching raw backdrop source image if provided."""
    if not RAW_DIR.exists():
        return None
    card_stem = Path(str(card.get("img", ""))).stem
    candidates = [slug] + ([card_stem] if card_stem else [])
    for stem in candidates:
        for ext in RAW_EXTENSIONS:
            path = RAW_DIR / f"{stem}{ext}"
            if path.is_file():
                return path
    return None


def _draw_radial_glow(
    base: Image.Image,
    center: Tuple[int, int],
    radius: int,
    color: Tuple[int, int, int],
    max_alpha: int,
) -> None:
    """Alpha-composite a smooth soft radial light sphere onto base RGBA image."""
    overlay = Image.new("RGBA", TARGET_SIZE, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    cx, cy = center
    steps = 28
    for i in range(steps, 0, -1):
        ratio = i / steps
        r = int(radius * ratio)
        alpha = int(max_alpha * ((1.0 - ratio) ** 2.1))
        if alpha <= 0 or r <= 0:
            continue
        draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(*color, alpha))
    overlay = overlay.filter(ImageFilter.GaussianBlur(radius=max(12, radius // 8)))
    base.alpha_composite(overlay)


def _draw_light_rays(
    base: Image.Image,
    origin: Tuple[int, int],
    color: Tuple[int, int, int],
    rng: random.Random,
) -> None:
    """Draw soft diagonal celestial light beams across the scene."""
    rays = Image.new("RGBA", TARGET_SIZE, (0, 0, 0, 0))
    rdraw = ImageDraw.Draw(rays)
    ox, oy = origin
    for i in range(6):
        angle = 0.55 + i * 0.24 + rng.uniform(-0.06, 0.06)
        spread = rng.uniform(0.08, 0.16)
        length = 1100
        p1 = (ox + int(math.cos(angle - spread) * length), oy + int(math.sin(angle - spread) * length))
        p2 = (ox + int(math.cos(angle + spread) * length), oy + int(math.sin(angle + spread) * length))
        rdraw.polygon([(ox, oy), p1, p2], fill=(*color, rng.randint(14, 30)))
    rays = rays.filter(ImageFilter.GaussianBlur(radius=18))
    base.alpha_composite(rays)


def _draw_four_point_star(
    draw: ImageDraw.ImageDraw,
    cx: int,
    cy: int,
    radius: int,
    color: Tuple[int, int, int],
    alpha: int,
) -> None:
    """Draw a crisp 4-point celestial star spark."""
    inner = max(1, radius // 4)
    pts = [
        (cx, cy - radius),
        (cx + inner, cy - inner),
        (cx + radius, cy),
        (cx + inner, cy + inner),
        (cx, cy + radius),
        (cx - inner, cy + inner),
        (cx - radius, cy),
        (cx - inner, cy - inner),
    ]
    draw.polygon(pts, fill=(*color, alpha))


def synthesize_artistic_fallback(card: dict, slug: str) -> Image.Image:
    """
    Create a painterly 1280x720 dark nebula & misty landscape backdrop seeded by
    each Major Arcana card's original artwork (border-cropped) and elemental palette.
    """
    element = resolve_major_element(card)
    deep_rgb, mid_rgb, gold_rgb = ELEMENT_PALETTES[element]
    rng = random.Random(slug)

    canvas = Image.new("RGBA", TARGET_SIZE, (*deep_rgb, 255))

    # Build wide mirrored atmospheric panorama from inner Rider-Waite illustration
    card_img_name = str(card.get("img", ""))
    card_path = CARDS_DIR / card_img_name
    if card_path.is_file():
        with Image.open(card_path) as src:
            w, h = src.size
            inner = src.crop((int(w * 0.10), int(h * 0.11), int(w * 0.90), int(h * 0.84))).convert("RGB")
            center_crop = ImageOps.fit(inner, (640, 720), method=Image.Resampling.LANCZOS)
            flipped = ImageOps.mirror(center_crop)
            pano = Image.new("RGB", TARGET_SIZE)
            pano.paste(flipped.crop((320, 0, 640, 720)), (0, 0))
            pano.paste(center_crop, (320, 0))
            pano.paste(flipped.crop((0, 0, 320, 720)), (960, 0))
            pano = pano.filter(ImageFilter.GaussianBlur(radius=3.5))
            pano = ImageEnhance.Color(pano).enhance(1.25)
            pano = ImageEnhance.Contrast(pano).enhance(1.18)
            pano = ImageEnhance.Brightness(pano).enhance(0.55)
            tinted = Image.blend(Image.new("RGB", TARGET_SIZE, deep_rgb), pano, alpha=0.62)
            canvas = Image.alpha_composite(canvas, tinted.convert("RGBA"))

    # Layered elemental nebula glows
    _draw_radial_glow(
        canvas,
        (int(TARGET_WIDTH * rng.uniform(0.24, 0.42)), int(TARGET_HEIGHT * rng.uniform(0.20, 0.42))),
        430,
        mid_rgb,
        135,
    )
    celestial_center = (
        int(TARGET_WIDTH * rng.uniform(0.45, 0.72)),
        int(TARGET_HEIGHT * rng.uniform(0.22, 0.36)),
    )
    _draw_radial_glow(canvas, celestial_center, 340, gold_rgb, 115)
    _draw_light_rays(canvas, celestial_center, gold_rgb, rng)

    # Luminous celestial moon / sun orb halo near upper horizon
    orb_layer = Image.new("RGBA", TARGET_SIZE, (0, 0, 0, 0))
    odraw = ImageDraw.Draw(orb_layer)
    orb_r = rng.randint(46, 72)
    odraw.ellipse(
        (celestial_center[0] - orb_r, celestial_center[1] - orb_r, celestial_center[0] + orb_r, celestial_center[1] + orb_r),
        fill=(*gold_rgb, 55),
        outline=(*gold_rgb, 130),
        width=2,
    )
    orb_layer = orb_layer.filter(ImageFilter.GaussianBlur(radius=3))
    canvas.alpha_composite(orb_layer)

    # Crisp jagged mountain / sanctuary silhouettes along lower third
    horizon = Image.new("RGBA", TARGET_SIZE, (0, 0, 0, 0))
    hdraw = ImageDraw.Draw(horizon)
    for layer_idx, (base_y, amp, shade_alpha) in enumerate([(475, 68, 130), (550, 48, 170), (630, 32, 215)]):
        pts: List[Tuple[int, int]] = [(0, TARGET_HEIGHT)]
        phase = rng.uniform(0, math.tau)
        for x in range(0, TARGET_WIDTH + 16, 16):
            ridge = (
                math.sin(x * 0.0065 + phase + layer_idx * 1.3) * amp
                + math.cos(x * 0.017 + phase * 1.7) * (amp * 0.45)
                + math.sin(x * 0.043 + phase) * (amp * 0.16)
            )
            pts.append((x, int(base_y + ridge)))
        pts.append((TARGET_WIDTH, TARGET_HEIGHT))
        r = max(4, deep_rgb[0] - layer_idx * 3)
        g = max(4, deep_rgb[1] - layer_idx * 3)
        b = max(8, deep_rgb[2] - layer_idx * 4)
        hdraw.polygon(pts, fill=(r, g, b, shade_alpha))
    horizon = horizon.filter(ImageFilter.GaussianBlur(radius=1.5))
    canvas.alpha_composite(horizon)

    # Fine starfield & 4-point celestial sparkles
    stars = Image.new("RGBA", TARGET_SIZE, (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(stars)
    for _ in range(180):
        sx = rng.randint(25, TARGET_WIDTH - 25)
        sy = rng.randint(18, int(TARGET_HEIGHT * 0.68))
        sr = rng.choice((1, 1, 1, 2))
        salpha = rng.randint(65, 205)
        scolor = gold_rgb if rng.random() < 0.45 else (232, 240, 250)
        sdraw.ellipse((sx - sr, sy - sr, sx + sr, sy + sr), fill=(*scolor, salpha))
    for _ in range(14):
        sx = rng.randint(100, TARGET_WIDTH - 100)
        sy = rng.randint(40, int(TARGET_HEIGHT * 0.52))
        _draw_four_point_star(sdraw, sx, sy, rng.randint(6, 13), gold_rgb, rng.randint(120, 210))
    canvas.alpha_composite(stars)

    # Soft dark outer vignette for WCAG overlay legibility
    frame = Image.new("RGBA", TARGET_SIZE, (5, 4, 10, 155))
    mask = Image.new("L", TARGET_SIZE, 255)
    mdraw = ImageDraw.Draw(mask)
    mdraw.ellipse(
        (int(TARGET_WIDTH * 0.10), int(TARGET_HEIGHT * 0.06), int(TARGET_WIDTH * 0.90), int(TARGET_HEIGHT * 0.82)),
        fill=25,
    )
    mask = mask.filter(ImageFilter.GaussianBlur(radius=90))
    frame.putalpha(mask)
    canvas.alpha_composite(frame)

    return canvas.convert("RGB")


def encode_webp_under_limit(img: Image.Image, dest_path: Path) -> Tuple[int, int]:
    """Resize/crop to 1280x720 and encode WebP stepping down quality to stay <= 200 KB."""
    fitted = ImageOps.fit(img.convert("RGB"), TARGET_SIZE, method=Image.Resampling.LANCZOS)
    best_bytes: Optional[bytes] = None
    used_quality = QUALITY_STEPS[-1]

    for q in QUALITY_STEPS:
        buf = io.BytesIO()
        fitted.save(buf, format="WEBP", quality=q, method=6)
        raw = buf.getvalue()
        best_bytes = raw
        used_quality = q
        if len(raw) <= MAX_BYTES:
            break

    assert best_bytes is not None
    dest_path.parent.mkdir(parents=True, exist_ok=True)
    dest_path.write_bytes(best_bytes)
    return len(best_bytes), used_quality


def optimize_all(generate_fallback: bool) -> int:
    """Process all 22 Major Arcana backdrops and update tarot-images.json."""
    if not JSON_PATH.is_file():
        print(f"ERROR: Missing {JSON_PATH}", file=sys.stderr)
        return 1

    data = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    majors = load_major_cards(data)
    if len(majors) != 22:
        print(f"ERROR: Expected 22 Major Arcana cards, found {len(majors)}", file=sys.stderr)
        return 1

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    oversized: List[str] = []
    processed = 0
    total_bytes = 0

    for card in majors:
        slug = slugify_major_card(card["number"], card["name"])
        dest_path = OUT_DIR / f"{slug}.webp"
        raw_src = find_raw_source(slug, card)

        if raw_src is not None:
            with Image.open(raw_src) as img:
                size_bytes, used_q = encode_webp_under_limit(img, dest_path)
            source_label = f"raw:{raw_src.name}"
        elif generate_fallback:
            fallback_img = synthesize_artistic_fallback(card, slug)
            size_bytes, used_q = encode_webp_under_limit(fallback_img, dest_path)
            source_label = "pillow-fallback"
        elif dest_path.is_file():
            with Image.open(dest_path) as existing:
                if existing.size == TARGET_SIZE and dest_path.stat().st_size <= MAX_BYTES:
                    size_bytes = dest_path.stat().st_size
                    used_q = -1
                    source_label = "existing-webp"
                else:
                    size_bytes, used_q = encode_webp_under_limit(existing, dest_path)
                    source_label = "recompressed-webp"
        else:
            print(f"MISSING source for {slug} (pass --generate-major-fallback or place in Tarot_Deck/backgrounds_raw/)")
            continue

        if dest_path.is_file():
            card["backdrop_url"] = f"/tarot/backgrounds/{slug}.webp"
            processed += 1
            total_bytes += size_bytes
            kb = size_bytes / 1024.0
            status = "OK" if size_bytes <= MAX_BYTES else "OVER_LIMIT"
            if size_bytes > MAX_BYTES:
                oversized.append(f"{dest_path.name} ({kb:.1f} KB)")
            q_str = f"q={used_q}" if used_q > 0 else "kept"
            print(f"[{status}] {dest_path.name:<28} 1280x720  {kb:6.1f} KB ({size_bytes:>6} B)  {q_str}  [{source_label}]")

    JSON_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"\nUpdated {JSON_PATH.name}: {processed}/22 Major Arcana mapped | Total: {total_bytes / 1024:.1f} KB")

    if oversized:
        print(f"ERROR: Files exceed 200 KB limit: {', '.join(oversized)}", file=sys.stderr)
        return 1
    return 0


def verify_all() -> int:
    """Verify 22/22 WebP files exist, are 1280x720, <= 200 KB, and mapped in JSON."""
    if not JSON_PATH.is_file():
        print(f"ERROR: Missing {JSON_PATH}", file=sys.stderr)
        return 1

    try:
        data = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        print(f"ERROR: Invalid JSON in {JSON_PATH}: {exc}", file=sys.stderr)
        return 1

    majors = load_major_cards(data)
    if len(majors) != 22:
        print(f"ERROR: Expected 22 Major Arcana cards, found {len(majors)}", file=sys.stderr)
        return 1

    errors: List[str] = []
    total_bytes = 0
    largest_name = ""
    largest_bytes = 0

    for card in majors:
        slug = slugify_major_card(card["number"], card["name"])
        expected_url = f"/tarot/backgrounds/{slug}.webp"
        file_path = OUT_DIR / f"{slug}.webp"

        if card.get("backdrop_url") != expected_url:
            errors.append(f"{card['name']}: backdrop_url={card.get('backdrop_url')!r} != {expected_url!r}")

        if not file_path.is_file():
            errors.append(f"Missing file: {file_path}")
            continue

        file_bytes = file_path.stat().st_size
        total_bytes += file_bytes
        if file_bytes > largest_bytes:
            largest_bytes = file_bytes
            largest_name = file_path.name

        if file_bytes > MAX_BYTES:
            errors.append(f"{file_path.name}: size {file_bytes} B exceeds {MAX_BYTES} B (200 KB)")

        try:
            with Image.open(file_path) as img:
                if img.format != "WEBP":
                    errors.append(f"{file_path.name}: format={img.format} != WEBP")
                if img.size != TARGET_SIZE:
                    errors.append(f"{file_path.name}: dimensions={img.size} != {TARGET_SIZE}")
        except Exception as exc:
            errors.append(f"{file_path.name}: unreadable image ({exc})")

        print(f"[VERIFIED] {file_path.name:<28} 1280x720  {file_bytes / 1024:6.1f} KB ({file_bytes:>6} B)")

    if errors:
        print("\nVERIFICATION FAILED:", file=sys.stderr)
        for err in errors:
            print(f" - {err}", file=sys.stderr)
        return 1

    print(
        f"\nVERIFY PASSED: 22/22 Major Arcana WebP backdrops valid | "
        f"Total: {total_bytes / 1024:.1f} KB ({total_bytes / (1024 * 1024):.2f} MB) | "
        f"Largest: {largest_name} ({largest_bytes / 1024:.1f} KB)"
    )
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Optimize & verify 16:9 WebP Major Arcana tarot backdrops.")
    parser.add_argument(
        "--generate-major-fallback",
        action="store_true",
        help="Synthesize painterly 1280x720 backdrops from Tarot_Deck/cards/ when raw sources are absent.",
    )
    parser.add_argument(
        "--verify",
        action="store_true",
        help="Strictly verify 22/22 Major Arcana WebP dimensions, <=200KB size, and JSON mapping.",
    )
    args = parser.parse_args()

    if args.verify:
        return verify_all()
    return optimize_all(generate_fallback=args.generate_major_fallback)


if __name__ == "__main__":
    sys.exit(main())
