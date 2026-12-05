"""Tests for stock validation and deduction when placing an order."""
import os
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select

# Use an isolated in-memory DB for tests
os.environ.setdefault("DB_PATH", ":memory:")

from backend.app.db import engine
from backend.app.models import metadata, products as products_table


@pytest.fixture(autouse=True)
def fresh_db():
    """Create tables and insert test products before each test, drop after."""
    metadata.create_all(engine)
    with engine.begin() as conn:
        conn.execute(products_table.insert(), [
            {"id": "t01", "name": "Test Laptop", "category": "laptop", "grade": "A",
             "battery": 90, "price": 10_000_000, "stock": 3, "description": None, "photo": None},
            {"id": "t02", "name": "Test Phone", "category": "dien-thoai", "grade": "B",
             "battery": 80, "price": 5_000_000, "stock": 1, "description": None, "photo": None},
        ])
    yield
    metadata.drop_all(engine)


@pytest.fixture
def client():
    from backend.app.main import app
    return TestClient(app)


def get_stock(product_id: str) -> int:
    with engine.connect() as conn:
        row = conn.execute(
            select(products_table.c.stock).where(products_table.c.id == product_id)
        ).fetchone()
    return row.stock if row else -1


ORDER_BASE = {
    "customer_name": "Test User",
    "customer_phone": "0901234567",
    "customer_email": "test@example.com",
    "customer_address": "123 Test St",
}


def test_order_deducts_stock(client):
    res = client.post("/api/orders", json={**ORDER_BASE, "items": [{"product_id": "t01", "quantity": 2}]})
    assert res.status_code == 201
    assert get_stock("t01") == 1


def test_order_rejects_excess_quantity(client):
    res = client.post("/api/orders", json={**ORDER_BASE, "items": [{"product_id": "t02", "quantity": 5}]})
    assert res.status_code == 409


def test_order_rejects_zero_stock(client):
    # Buy the last one first
    client.post("/api/orders", json={**ORDER_BASE, "items": [{"product_id": "t02", "quantity": 1}]})
    assert get_stock("t02") == 0
    # Second attempt should fail
    res = client.post("/api/orders", json={**ORDER_BASE, "items": [{"product_id": "t02", "quantity": 1}]})
    assert res.status_code == 409


def test_order_requires_all_customer_fields(client):
    res = client.post("/api/orders", json={
        "customer_name": "",
        "customer_phone": "0901234567",
        "customer_email": "a@b.com",
        "customer_address": "addr",
        "items": [{"product_id": "t01", "quantity": 1}],
    })
    assert res.status_code == 422


def test_order_validates_phone(client):
    res = client.post("/api/orders", json={
        **ORDER_BASE,
        "customer_phone": "123",
        "items": [{"product_id": "t01", "quantity": 1}],
    })
    assert res.status_code == 422


def test_shipping_free_on_large_order(client):
    # t01 price=10M, qty=1 -> subtotal 10M >= 500k -> free shipping
    res = client.post("/api/orders", json={**ORDER_BASE, "items": [{"product_id": "t01", "quantity": 1}]})
    assert res.status_code == 201
    assert res.json()["shipping_fee"] == 0


def test_shipping_charged_on_small_order(client):
    # t02 price=5M >= 500k -> also free; use a cheap product workaround:
    # Insert a cheap product just for this test
    with engine.begin() as conn:
        conn.execute(products_table.insert().values(
            id="t03", name="Cheap Item", category="phu-kien", grade="A",
            battery=None, price=100_000, stock=10, description=None, photo=None,
        ))
    res = client.post("/api/orders", json={**ORDER_BASE, "items": [{"product_id": "t03", "quantity": 1}]})
    assert res.status_code == 201
    assert res.json()["shipping_fee"] == 30_000
