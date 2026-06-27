"""POST /api/optimise-cart — mocked AI provider only."""

import json
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient

import main
from tests.conftest import make_mock_ai_provider


def test_optimise_cart_success(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    response_data = {
        "suggestions": [
            {
                "action": "remove",
                "item": "Soda",
                "reason": "Over budget and high sugar.",
            }
        ]
    }
    mock_provider = make_mock_ai_provider(response_data)
    monkeypatch.setattr(main, "_ai_provider", mock_provider)

    body = {
        "budget": 200,
        "diet_goal": "weight-loss",
        "cart": [
            {"barcode": "1", "name": "Soda", "price": 60, "quantity": 2},
            {"barcode": "2", "name": "Bread", "price": 45, "quantity": 1},
        ],
    }
    response = client.post("/api/optimise-cart", json=body)
    assert response.status_code == 200
    data = response.json()
    assert data["budget"] == 200
    assert data["cart_total"] == 165
    assert len(data["suggestions"]) == 1
    assert data["suggestions"][0]["action"] == "remove"


def test_optimise_cart_empty_suggestions(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    mock_provider = make_mock_ai_provider({"suggestions": []})
    monkeypatch.setattr(main, "_ai_provider", mock_provider)

    response = client.post(
        "/api/optimise-cart",
        json={"budget": 1000, "diet_goal": "balanced", "cart": []},
    )
    assert response.status_code == 200
    assert response.json()["suggestions"] == []
    assert response.json()["cart_total"] == 0


def test_optimise_malformed_ai_response_defaults_to_empty_list(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    mock_provider = make_mock_ai_provider({"suggestions": "not-a-list"})
    monkeypatch.setattr(main, "_ai_provider", mock_provider)

    response = client.post(
        "/api/optimise-cart",
        json={"budget": 100, "diet_goal": "balanced", "cart": []},
    )
    assert response.status_code == 200
    assert response.json()["suggestions"] == []


def test_optimise_requires_ai_provider(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(main, "_ai_provider", None)
    monkeypatch.setattr(
        main, "get_provider", lambda: (_ for _ in ()).throw(ValueError("No AI key set"))
    )

    response = client.post(
        "/api/optimise-cart",
        json={"budget": 100, "diet_goal": "balanced", "cart": []},
    )
    assert response.status_code == 500
    assert "AI Provider error" in response.json()["detail"]
