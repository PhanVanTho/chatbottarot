"""
Automated test suite for Task 2.1: SePay Webhook 4-Layer Security, XOR Decoding,
Atomic Idempotency, and Hybrid Polling Optimization.

Runs in complete isolation against a temporary SQLite DB (`tmp_path`).
Never touches production `database.db` or calls external SePay endpoints.
"""

from pathlib import Path
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app
from app.models.base_db import UserDB
from app.routers.payment import XOR_KEY, encode_payment_id
from app.security.security import get_current_user

TEST_WEBHOOK_KEY = "test_sepay_webhook_secret_key_2026"
TEST_BANK_ACCOUNT = "0327152710"


@pytest.fixture()
def isolated_env(tmp_path: Path, monkeypatch):
    """Provide an isolated temporary SQLite database and clean SePay settings."""
    test_db_file = str(tmp_path / "test_tarot.db")

    # Patch settings cleanly in memory for the duration of the test
    monkeypatch.setattr(settings, "DB_PATH", test_db_file)
    monkeypatch.setattr(settings, "NAME_WEB", "TAROTTALK")
    monkeypatch.setattr(settings, "SEPAY_WEBHOOK_API_KEY", TEST_WEBHOOK_KEY)
    monkeypatch.setattr(settings, "SEPAY_API_KEY", TEST_WEBHOOK_KEY)
    monkeypatch.setattr(settings, "SEPAY_ACCOUNT_NUMBER", TEST_BANK_ACCOUNT)

    # Also update UserDB.__init__ default db_path binding via subclass/monkeypatch
    orig_init = UserDB.__init__

    def _patched_init(self, db_path: str = test_db_file, timeout: float = 10.0):
        return orig_init(self, db_path=test_db_file, timeout=timeout)

    monkeypatch.setattr(UserDB, "__init__", _patched_init)

    db = UserDB()
    db.save_sepay_settings(
        enabled=True,
        bank_brand="MBBank",
        account_number=TEST_BANK_ACCOUNT,
        account_holder="TEST HOLDER",
        api_key=TEST_WEBHOOK_KEY,
        webhook_api_key=TEST_WEBHOOK_KEY,
    )
    user_id = db.add("webhook_buyer", "hashed_pw", "buyer@tarot.test", is_admin=0)
    db.close()

    with TestClient(app) as client:
        yield client, user_id, test_db_file

    app.dependency_overrides.clear()


def _create_order(user_id: int, amount_vnd: int = 50000, tokens: float = 50.0) -> int:
    db = UserDB()
    payment_id = db.create_payment(
        user_id=user_id,
        package_id=1,
        amount_vnd=amount_vnd,
        tokens=tokens,
    )
    db.close()
    return payment_id


def test_webhook_missing_or_invalid_apikey(isolated_env):
    client, user_id, _ = isolated_env
    payment_id = _create_order(user_id)
    code_hex = encode_payment_id(payment_id)

    payload = {
        "id": 100001,
        "gateway": "MBBank",
        "accountNumber": TEST_BANK_ACCOUNT,
        "transferType": "in",
        "transferAmount": 50000.0,
        "content": f"TAROTTALKNAPTOKEN{code_hex}",
    }

    # 1. Missing Authorization header -> 401
    res_missing = client.post("/api/v1/payment/webhook", json=payload)
    assert res_missing.status_code == 401
    assert res_missing.json()["detail"] == "Invalid SePay Webhook API Key"

    # 2. Invalid API key -> 401
    res_wrong = client.post(
        "/api/v1/payment/webhook",
        json=payload,
        headers={"Authorization": "Apikey wrong_attacker_key"},
    )
    assert res_wrong.status_code == 401
    assert res_wrong.json()["detail"] == "Invalid SePay Webhook API Key"


def test_webhook_valid_credit_and_xor_decode(isolated_env):
    client, user_id, _ = isolated_env
    payment_id = _create_order(user_id, amount_vnd=50000, tokens=50.0)

    db = UserDB()
    initial_balance = float(db.get_user_by_id(user_id)["token_balance"])
    db.create_payment_report(user_id, payment_id, "Delayed transfer test")
    db.close()

    # Verify XOR encoding/decoding explicitly
    expected_hex = hex(payment_id ^ XOR_KEY)[2:].upper()
    assert encode_payment_id(payment_id) == expected_hex

    payload = {
        "id": 99887766,
        "gateway": "MBBank",
        "transactionDate": "2026-11-20 17:15:00",
        "accountNumber": TEST_BANK_ACCOUNT,
        "code": None,
        "content": f"CT DEN: TAROTTALKNAPTOKEN{expected_hex.lower()} chuyen tien",
        "transferType": "in",
        "transferAmount": 50000.0,
        "accumulated": 150000.0,
        "referenceCode": "FT26325001",
    }

    res = client.post(
        "/api/v1/payment/webhook",
        json=payload,
        headers={"Authorization": f"apikey {TEST_WEBHOOK_KEY}"},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["success"] is True
    assert body["payment_id"] == payment_id
    assert body["tokens_credited"] == 50.0

    # Verify DB state: payment completed, sepay_id stored, user balance updated,
    # token_history 'in' inserted, and pending payment_reports auto-resolved
    db = UserDB()
    payment_row = db.get_payment(payment_id)
    assert payment_row["status"] == "completed"
    assert payment_row["sepay_id"] == "99887766"

    updated_user = db.get_user_by_id(user_id)
    assert float(updated_user["token_balance"]) == pytest.approx(initial_balance + 50.0)

    tx_history = db.get_token_history(user_id)
    in_records = [row for row in tx_history if row["type"] == "in" and float(row["amount"]) == 50.0]
    assert len(in_records) >= 1

    reports = db.get_all_payment_reports()
    matching_reports = [r for r in reports if r["payment_id"] == payment_id]
    assert len(matching_reports) == 1
    assert matching_reports[0]["status"] == "resolved"
    db.close()


def test_webhook_idempotency_no_double_credit(isolated_env):
    client, user_id, _ = isolated_env
    payment_id = _create_order(user_id, amount_vnd=100000, tokens=150.0)
    hex_code = encode_payment_id(payment_id)

    db = UserDB()
    initial_balance = float(db.get_user_by_id(user_id)["token_balance"])
    db.close()

    payload = {
        "id": 55443322,
        "gateway": "MBBank",
        "accountNumber": TEST_BANK_ACCOUNT,
        "transferType": "in",
        "transferAmount": 100000.0,
        "content": f"TAROTTALKNAPTOKEN{hex_code}",
    }
    headers = {"Authorization": f"Apikey {TEST_WEBHOOK_KEY}"}

    res1 = client.post("/api/v1/payment/webhook", json=payload, headers=headers)
    assert res1.status_code == 200
    assert res1.json()["tokens_credited"] == 150.0

    # Replay 2nd and 3rd times with identical SePay transaction ID
    res2 = client.post("/api/v1/payment/webhook", json=payload, headers=headers)
    res3 = client.post("/api/v1/payment/webhook", json=payload, headers=headers)
    assert res2.status_code == 200
    assert res2.json() == {"success": True, "message": "Already processed (idempotent)"}
    assert res3.status_code == 200
    assert res3.json() == {"success": True, "message": "Already processed (idempotent)"}

    # Even with a different sepay_id targeting an already-completed order, must stay idempotent
    payload_diff_tx = dict(payload, id=55443399)
    res4 = client.post("/api/v1/payment/webhook", json=payload_diff_tx, headers=headers)
    assert res4.status_code == 200
    assert res4.json() == {"success": True, "message": "Already processed (idempotent)"}

    db = UserDB()
    assert float(db.get_user_by_id(user_id)["token_balance"]) == pytest.approx(initial_balance + 150.0)
    db.close()


def test_webhook_ignore_outgoing_transfer(isolated_env):
    client, user_id, _ = isolated_env
    payment_id = _create_order(user_id, amount_vnd=50000, tokens=50.0)
    hex_code = encode_payment_id(payment_id)

    db = UserDB()
    initial_balance = float(db.get_user_by_id(user_id)["token_balance"])
    db.close()

    payload = {
        "id": 777001,
        "gateway": "MBBank",
        "accountNumber": TEST_BANK_ACCOUNT,
        "transferType": "out",
        "transferAmount": 50000.0,
        "content": f"TAROTTALKNAPTOKEN{hex_code}",
    }

    res = client.post(
        "/api/v1/payment/webhook",
        json=payload,
        headers={"Authorization": f"Apikey {TEST_WEBHOOK_KEY}"},
    )
    assert res.status_code == 200
    assert res.json() == {"success": True, "message": "Ignored non-incoming transaction"}

    db = UserDB()
    assert db.get_payment(payment_id)["status"] == "pending"
    assert float(db.get_user_by_id(user_id)["token_balance"]) == pytest.approx(initial_balance)
    db.close()


def test_webhook_insufficient_amount(isolated_env):
    client, user_id, _ = isolated_env
    payment_id = _create_order(user_id, amount_vnd=50000, tokens=50.0)
    hex_code = encode_payment_id(payment_id)

    db = UserDB()
    initial_balance = float(db.get_user_by_id(user_id)["token_balance"])
    db.close()

    payload = {
        "id": 777002,
        "gateway": "MBBank",
        "accountNumber": f" {TEST_BANK_ACCOUNT} ",
        "transferType": "in",
        "transferAmount": 49000.0,
        "content": f"TAROTTALKNAPTOKEN{hex_code}",
    }

    res = client.post(
        "/api/v1/payment/webhook",
        json=payload,
        headers={"Authorization": f"Apikey {TEST_WEBHOOK_KEY}"},
    )
    assert res.status_code == 200
    assert res.json() == {"success": True, "message": "Insufficient transfer amount"}

    db = UserDB()
    assert db.get_payment(payment_id)["status"] == "pending"
    assert float(db.get_user_by_id(user_id)["token_balance"]) == pytest.approx(initial_balance)
    db.close()


def test_webhook_recover_expired_failed_order(isolated_env):
    client, user_id, _ = isolated_env
    payment_id = _create_order(user_id, amount_vnd=50000, tokens=50.0)
    hex_code = encode_payment_id(payment_id)

    db = UserDB()
    initial_balance = float(db.get_user_by_id(user_id)["token_balance"])
    db.update_payment_status(payment_id, "failed")
    assert db.get_payment(payment_id)["status"] == "failed"
    db.close()

    payload = {
        "id": 777003,
        "gateway": "MBBank",
        "accountNumber": TEST_BANK_ACCOUNT,
        "transferType": "in",
        "transferAmount": 50000.0,
        "content": f"TAROTTALKNAPTOKEN{hex_code}",
    }

    res = client.post(
        "/api/v1/payment/webhook",
        json=payload,
        headers={"Authorization": f"Bearer {TEST_WEBHOOK_KEY}"},
    )
    assert res.status_code == 200
    assert res.json()["success"] is True
    assert res.json()["tokens_credited"] == 50.0

    db = UserDB()
    assert db.get_payment(payment_id)["status"] == "completed"
    assert db.get_payment(payment_id)["sepay_id"] == "777003"
    assert float(db.get_user_by_id(user_id)["token_balance"]) == pytest.approx(initial_balance + 50.0)
    db.close()


def test_polling_reads_db_after_webhook(isolated_env):
    client, user_id, _ = isolated_env
    payment_id = _create_order(user_id, amount_vnd=50000, tokens=50.0)
    hex_code = encode_payment_id(payment_id)

    db = UserDB()
    buyer = db.get_user_by_id(user_id)
    db.close()

    # Override user auth dependency for status endpoint
    app.dependency_overrides[get_current_user] = lambda: buyer

    # 1. Process webhook first
    wh_res = client.post(
        "/api/v1/payment/webhook",
        json={
            "id": 888001,
            "gateway": "MBBank",
            "accountNumber": TEST_BANK_ACCOUNT,
            "transferType": "in",
            "transferAmount": 50000.0,
            "content": f"TAROTTALKNAPTOKEN{hex_code}",
        },
        headers={"Authorization": f"Apikey {TEST_WEBHOOK_KEY}"},
    )
    assert wh_res.status_code == 200

    # 2. Assert sync_sepay is NOT invoked when payment is already completed in DB
    with patch("app.routers.payment.sync_sepay") as mock_sync:
        status_res = client.get(f"/api/v1/payment/status/{payment_id}")
        assert status_res.status_code == 200
        data = status_res.json()
        assert data["status"] == "completed"
        assert data["tokens"] == 50.0
        assert data["token_balance"] == pytest.approx(float(buyer["token_balance"]) + 50.0)
        mock_sync.assert_not_called()

