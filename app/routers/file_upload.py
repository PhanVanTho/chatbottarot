import os
from pathlib import Path
from typing import Dict, Set, Tuple
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse

from app.config import settings
from app.models.file_upload import FileUpload
from app.security.security import get_current_user

router = APIRouter(prefix="/upload-file", tags=["file-upload"])

MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_LOGO_BYTES = 2 * 1024 * 1024    # 2 MB
CHUNK_SIZE = 64 * 1024

SAFE_IMAGE_MIME: Dict[str, str] = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
}

LOGO_IMAGE_MIME: Dict[str, str] = {
    **SAFE_IMAGE_MIME,
    ".ico": "image/x-icon",
}


def _matches_image_magic(ext: str, header: bytes) -> bool:
    """Validate actual binary magic bytes against the declared image extension."""
    if ext == ".png":
        return header.startswith(b"\x89PNG\r\n\x1a\n")
    if ext in (".jpg", ".jpeg"):
        return header.startswith(b"\xff\xd8\xff")
    if ext == ".webp":
        return len(header) >= 12 and header[:4] == b"RIFF" and header[8:12] == b"WEBP"
    if ext == ".ico":
        return header.startswith(b"\x00\x00\x01\x00")
    return False


async def read_validated_upload(
    file: UploadFile,
    allowed_exts: Set[str],
    max_bytes: int,
) -> Tuple[str, bytes]:
    """Read uploaded file in chunks, enforcing extension whitelist, size limit, and magic bytes."""
    raw_name = (file.filename or "").strip()
    safe_filename = os.path.basename(raw_name)
    ext = os.path.splitext(safe_filename)[1].lower()
    if not safe_filename or ext not in allowed_exts:
        raise HTTPException(
            status_code=415,
            detail="Định dạng tệp không được phép. Chỉ chấp nhận tệp ảnh hợp lệ.",
        )

    buf = bytearray()
    total_read = 0
    while True:
        chunk = await file.read(CHUNK_SIZE)
        if not chunk:
            break
        total_read += len(chunk)
        if total_read > max_bytes:
            raise HTTPException(
                status_code=413,
                detail=f"Dung lượng tệp vượt quá giới hạn tối đa ({max_bytes // (1024 * 1024)} MB).",
            )
        buf.extend(chunk)

    data = bytes(buf)
    if not data or not _matches_image_magic(ext, data[:16]):
        raise HTTPException(
            status_code=400,
            detail="Nội dung tệp không hợp lệ hoặc không khớp định dạng ảnh.",
        )
    return ext, data


def _get_upload_dir() -> Path:
    upload_dir = (Path(settings.DIR_ROOT) / "utils" / "download").resolve()
    upload_dir.mkdir(parents=True, exist_ok=True)
    return upload_dir


def _resolve_upload_path(filename: str) -> Tuple[str, Path]:
    """Sanitize and verify filename resolves strictly inside UPLOAD_DIR."""
    if (
        not filename
        or "/" in filename
        or "\\" in filename
        or ".." in filename
        or "\x00" in filename
    ):
        raise HTTPException(status_code=400, detail="Tên tệp không hợp lệ.")

    safe_name = os.path.basename(filename)
    if safe_name != filename:
        raise HTTPException(status_code=400, detail="Tên tệp không hợp lệ.")

    upload_dir = _get_upload_dir()
    target_path = (upload_dir / safe_name).resolve()
    if not target_path.is_relative_to(upload_dir) or target_path == upload_dir:
        raise HTTPException(status_code=400, detail="Đường dẫn tệp không hợp lệ.")

    if not target_path.is_file():
        raise HTTPException(status_code=404, detail="File not found")

    return safe_name, target_path


@router.post("/upload/", response_model=FileUpload)
async def upload_file(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    ext, content = await read_validated_upload(
        file,
        allowed_exts=set(SAFE_IMAGE_MIME.keys()),
        max_bytes=MAX_UPLOAD_BYTES,
    )
    unique_filename = f"{uuid4().hex}{ext}"
    file_path = _get_upload_dir() / unique_filename
    file_path.write_bytes(content)

    download_url = f"{router.prefix}/download/{unique_filename}"
    return FileUpload(filename=unique_filename, download_url=download_url)


@router.get("/download/{filename}")
async def download_file(filename: str):
    """Tải xuống tệp an toàn dưới dạng attachment."""
    safe_name, target_path = _resolve_upload_path(filename)
    return FileResponse(
        path=str(target_path),
        filename=safe_name,
        media_type="application/octet-stream",
        headers={
            "Content-Disposition": f'attachment; filename="{safe_name}"',
            "X-Content-Type-Options": "nosniff",
        },
    )


@router.get("/view/{filename}")
async def view_file(filename: str):
    """Xem trước ảnh tĩnh an toàn; các định dạng khác buộc tải xuống dạng attachment."""
    safe_name, target_path = _resolve_upload_path(filename)
    ext = target_path.suffix.lower()

    if ext in LOGO_IMAGE_MIME:
        return FileResponse(
            path=str(target_path),
            media_type=LOGO_IMAGE_MIME[ext],
            headers={
                "Content-Disposition": f'inline; filename="{safe_name}"',
                "X-Content-Type-Options": "nosniff",
            },
        )

    return FileResponse(
        path=str(target_path),
        media_type="application/octet-stream",
        filename=safe_name,
        headers={
            "Content-Disposition": f'attachment; filename="{safe_name}"',
            "X-Content-Type-Options": "nosniff",
        },
    )
