from fastapi import APIRouter, HTTPException
from app.models.base_db import UserDB

router = APIRouter(prefix="/policies", tags=["Policies"])

@router.get("")
def list_policies():
    """Lấy danh sách các trang chính sách pháp lý đã xuất bản."""
    db = UserDB()
    return db.get_all_policies(published_only=True)

@router.get("/{slug}")
def get_policy_detail(slug: str):
    """Lấy chi tiết nội dung Markdown của một trang chính sách cụ thể."""
    db = UserDB()
    policy = db.get_policy_by_slug(slug, published_only=True)
    if not policy:
        raise HTTPException(status_code=404, detail="POLICY_NOT_FOUND")
    return policy

