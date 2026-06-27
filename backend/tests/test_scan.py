"""POST /api/scan — mocked AI provider + Supabase."""

import json
from unittest.mock import MagicMock

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

import main
from tests.conftest import (
    make_mock_ai_provider,
    make_mock_supabase,
    sample_ai_scan_response,
    sample_product,
)


def test_scan_success(client: TestClient, scan_mocks: dict) -> None:
    body = {
        "cart_item_id": "11111111-1111-1111-1111-111111111111",
        "barcode": "1000000000001",
        "session_id": "sess-test",
        "budget": 500,
        "diet_goal": "weight-loss",
        "cart_total": 150,
    }
    response = client.post("/api/scan", json=body)
    assert response.status_code == 200, response.text
    data = response.json()
    assert data["cart_item_id"] == body["cart_item_id"]
    assert data["warning"] is not None
    assert data["swap"] is not None
    assert data["swap"]["name"] == "Store Brand Chips"
    assert data["product"]["name"] == "Test Chips"
    assert data["product"]["barcode"] == "1000000000001"
    scan_mocks["provider"].generate_content.assert_called_once()


def test_scan_requires_ai_provider(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """When no AI provider is configured, /api/scan should return 500."""
    monkeypatch.setattr(main, "_ai_provider", None)
    # Make get_provider raise so get_ai() fails
    monkeypatch.setattr(
        main, "get_provider", lambda: (_ for _ in ()).throw(ValueError("No AI key set"))
    )

    body = {
        "cart_item_id": "11111111-1111-1111-1111-111111111111",
        "barcode": "1000000000001",
        "session_id": "sess",
        "budget": 500,
        "diet_goal": "balanced",
        "cart_total": 0,
    }
    response = client.post("/api/scan", json=body)
    assert response.status_code == 500
    assert "AI Provider error" in response.json()["detail"]


def test_scan_product_not_found(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    mock_provider = make_mock_ai_provider()
    monkeypatch.setattr(main, "_ai_provider", mock_provider)

    def _not_found(_barcode: str) -> None:
        raise HTTPException(status_code=404, detail="Product not found")

    monkeypatch.setattr(main, "fetch_product", _not_found)

    body = {
        "cart_item_id": "11111111-1111-1111-1111-111111111111",
        "barcode": "9999999999999",
        "session_id": "sess",
        "budget": 500,
        "diet_goal": "balanced",
        "cart_total": 0,
    }
    response = client.post("/api/scan", json=body)
    assert response.status_code == 404


def test_scan_invalid_body(client: TestClient) -> None:
    response = client.post("/api/scan", json={"barcode": "123"})
    assert response.status_code == 422


def test_scan_ai_error_returns_502(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """When the AI provider raises, /api/scan returns 502."""
    mock_provider = MagicMock()
    mock_provider.generate_content.side_effect = ValueError("parse failed")
    monkeypatch.setattr(main, "_ai_provider", mock_provider)
    monkeypatch.setattr("main.fetch_product", lambda b: sample_product(b))
    monkeypatch.setattr(main, "get_supabase", lambda: make_mock_supabase())

    body = {
        "cart_item_id": "11111111-1111-1111-1111-111111111111",
        "barcode": "1000000000001",
        "session_id": "sess",
        "budget": 500,
        "diet_goal": "balanced",
        "cart_total": 0,
    }
    response = client.post("/api/scan", json=body)
    assert response.status_code == 502
    assert "AI error" in response.json()["detail"]


def test_scan_swap_non_dict_treated_as_null(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    payload = sample_ai_scan_response()
    payload["swap"] = "invalid-not-an-object"
    mock_provider = make_mock_ai_provider(payload)
    monkeypatch.setattr(main, "_ai_provider", mock_provider)
    monkeypatch.setattr("main.fetch_product", lambda b: sample_product(b))
    monkeypatch.setattr(main, "get_supabase", lambda: make_mock_supabase())

    body = {
        "cart_item_id": "11111111-1111-1111-1111-111111111111",
        "barcode": "1000000000001",
        "session_id": "sess",
        "budget": 500,
        "diet_goal": "balanced",
        "cart_total": 0,
    }
    response = client.post("/api/scan", json=body)
    assert response.status_code == 200
    assert response.json()["swap"] is None
