import os
import json
from PIL import Image


def generate_small_backdrops(bg_dir: str = "Tarot_Deck/backgrounds", max_kb: float = 60.0) -> int:
    count = 0
    for fname in sorted(os.listdir(bg_dir)):
        if not fname.endswith(".webp") or fname.endswith("-sm.webp"):
            continue
        src = os.path.join(bg_dir, fname)
        dst = os.path.join(bg_dir, fname[:-5] + "-sm.webp")
        img = Image.open(src).resize((640, 360), Image.Resampling.LANCZOS)
        q = 72
        while q >= 40:
            img.save(dst, "WEBP", quality=q, method=6)
            if os.path.getsize(dst) / 1024.0 <= max_kb:
                break
            q -= 6
        count += 1
    return count


def validate_backdrops(json_path: str = "Tarot_Deck/tarot-images.json", bg_dir: str = "Tarot_Deck/backgrounds"):
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    errors = []
    ok = 0
    for card in data.get("cards", []):
        bu = card.get("backdrop_url")
        if not bu:
            continue
        if not bu.startswith("/tarot/backgrounds/") or not bu.endswith(".webp"):
            errors.append(f"Invalid URL format for {card['name']}: {bu}")
            continue
        fname = bu.split("/")[-1]
        full_path = os.path.join(bg_dir, fname)
        sm_path = os.path.join(bg_dir, fname[:-5] + "-sm.webp")
        if not os.path.exists(full_path):
            errors.append(f"Missing file: {full_path}")
            continue
        kb = os.path.getsize(full_path) / 1024.0
        if kb > 200.0:
            errors.append(f"Exceeds 200KB ({kb:.1f}KB): {full_path}")
        if not os.path.exists(sm_path):
            errors.append(f"Missing -sm file: {sm_path}")
        ok += 1

    print(f"Validated {ok} backdrops, errors={len(errors)}")
    for err in errors:
        print(" -", err)
    return len(errors) == 0


if __name__ == "__main__":
    import sys
    if "--generate-sm" in sys.argv:
        n = generate_small_backdrops()
        print(f"Generated {n} -sm.webp files.")
    valid = validate_backdrops()
    sys.exit(0 if valid else 1)

