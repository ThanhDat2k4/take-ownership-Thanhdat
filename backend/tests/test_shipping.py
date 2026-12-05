"""Tests for shipping fee rule: free >= 500.000 VND, else 30.000 VND."""
import pytest
from backend.app.routers.orders import FREE_SHIPPING_THRESHOLD, SHIPPING_FEE


def calc_shipping(subtotal: int) -> int:
    return 0 if subtotal >= FREE_SHIPPING_THRESHOLD else SHIPPING_FEE


@pytest.mark.parametrize("subtotal,expected", [
    (0, 30_000),
    (100_000, 30_000),
    (499_999, 30_000),
    (500_000, 0),
    (500_001, 0),
    (1_000_000, 0),
])
def test_shipping_fee(subtotal: int, expected: int):
    assert calc_shipping(subtotal) == expected


def test_free_threshold_is_500k():
    assert FREE_SHIPPING_THRESHOLD == 500_000


def test_shipping_fee_is_30k():
    assert SHIPPING_FEE == 30_000
