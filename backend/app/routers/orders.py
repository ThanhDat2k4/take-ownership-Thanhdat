"""Orders router — POST /api/orders, GET /api/orders/{order_code}."""
import re
import random
import string
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import select, update
from ..db import engine
from ..models import products as products_table, orders as orders_table, order_lines as lines_table

router = APIRouter(prefix="/orders", tags=["orders"])

FREE_SHIPPING_THRESHOLD = 500_000
SHIPPING_FEE = 30_000


# ── schemas ──────────────────────────────────────────────────────────────────

class OrderLineIn(BaseModel):
    product_id: str
    quantity: int


class OrderIn(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    items: list[OrderLineIn]


class OrderLineOut(BaseModel):
    product_id: str
    product_name: str
    quantity: int
    unit_price: int


class OrderOut(BaseModel):
    id: int
    order_code: str
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    shipping_fee: int
    total: int
    status: str
    created_at: Optional[str]
    lines: list[OrderLineOut]


# ── helpers ───────────────────────────────────────────────────────────────────

def _gen_order_code() -> str:
    today = datetime.now(timezone.utc).strftime('%Y%m%d')
    suffix = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
    return f"TO-{today}-{suffix}"


_PHONE_RE = re.compile(r'^0\d{9}$')
_EMAIL_RE = re.compile(r'^[^@\s]+@[^@\s]+\.[^@\s]+$')


def _validate_customer(data: OrderIn):
    errors = []
    if not data.customer_name.strip():
        errors.append("customer_name is required")
    if not data.customer_phone.strip():
        errors.append("customer_phone is required")
    elif not _PHONE_RE.match(data.customer_phone.strip()):
        errors.append("customer_phone must be 10 digits starting with 0")
    if not data.customer_email.strip():
        errors.append("customer_email is required")
    elif not _EMAIL_RE.match(data.customer_email.strip()):
        errors.append("customer_email is invalid")
    if not data.customer_address.strip():
        errors.append("customer_address is required")
    if errors:
        raise HTTPException(status_code=422, detail=errors)


# ── routes ────────────────────────────────────────────────────────────────────

@router.post("", response_model=OrderOut, status_code=201)
def create_order(data: OrderIn):
    _validate_customer(data)

    if not data.items:
        raise HTTPException(status_code=422, detail=["cart is empty"])

    with engine.begin() as conn:
        # Validate stock for every line
        line_details = []
        subtotal = 0
        for item in data.items:
            row = conn.execute(
                select(products_table).where(products_table.c.id == item.product_id)
            ).fetchone()
            if not row:
                raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")
            if row.stock < item.quantity:
                raise HTTPException(
                    status_code=409,
                    detail=f"Not enough stock for '{row.name}': requested {item.quantity}, available {row.stock}",
                )
            line_details.append({
                'product_id': item.product_id,
                'product_name': row.name,
                'quantity': item.quantity,
                'unit_price': row.price,
            })
            subtotal += row.price * item.quantity

        shipping_fee = 0 if subtotal >= FREE_SHIPPING_THRESHOLD else SHIPPING_FEE
        total = subtotal + shipping_fee
        order_code = _gen_order_code()

        result = conn.execute(
            orders_table.insert().values(
                order_code=order_code,
                customer_name=data.customer_name.strip(),
                customer_phone=data.customer_phone.strip(),
                customer_email=data.customer_email.strip(),
                customer_address=data.customer_address.strip(),
                shipping_fee=shipping_fee,
                total=total,
                status='New',
            )
        )
        order_id = result.inserted_primary_key[0]

        for ld in line_details:
            conn.execute(
                lines_table.insert().values(
                    order_id=order_id,
                    product_id=ld['product_id'],
                    quantity=ld['quantity'],
                    unit_price=ld['unit_price'],
                )
            )
            # Deduct stock
            conn.execute(
                update(products_table)
                .where(products_table.c.id == ld['product_id'])
                .values(stock=products_table.c.stock - ld['quantity'])
            )

        order_row = conn.execute(
            select(orders_table).where(orders_table.c.id == order_id)
        ).fetchone()

    return _build_order_out(order_row, line_details)


@router.get("/{order_code}", response_model=OrderOut)
def get_order(order_code: str):
    with engine.connect() as conn:
        order_row = conn.execute(
            select(orders_table).where(orders_table.c.order_code == order_code)
        ).fetchone()
        if not order_row:
            raise HTTPException(status_code=404, detail="Order not found")

        line_rows = conn.execute(
            select(lines_table, products_table.c.name.label('product_name'))
            .join(products_table, lines_table.c.product_id == products_table.c.id)
            .where(lines_table.c.order_id == order_row.id)
        ).fetchall()

    lines = [
        {
            'product_id': r.product_id,
            'product_name': r.product_name,
            'quantity': r.quantity,
            'unit_price': r.unit_price,
        }
        for r in line_rows
    ]
    return _build_order_out(order_row, lines)


def _build_order_out(order_row, lines: list[dict]) -> dict:
    created = order_row.created_at
    return {
        'id': order_row.id,
        'order_code': order_row.order_code,
        'customer_name': order_row.customer_name,
        'customer_phone': order_row.customer_phone,
        'customer_email': order_row.customer_email,
        'customer_address': order_row.customer_address,
        'shipping_fee': order_row.shipping_fee,
        'total': order_row.total,
        'status': order_row.status,
        'created_at': str(created) if created else None,
        'lines': lines,
    }


@router.get("/lookup")
def lookup_by_phone(phone: str):
    """Return all orders for a given phone number."""
    with engine.connect() as conn:
        order_rows = conn.execute(
            select(orders_table)
            .where(orders_table.c.customer_phone == phone.strip())
            .order_by(orders_table.c.created_at.desc())
        ).fetchall()
        result = []
        for o in order_rows:
            line_rows = conn.execute(
                select(lines_table, products_table.c.name.label('product_name'))
                .join(products_table, lines_table.c.product_id == products_table.c.id)
                .where(lines_table.c.order_id == o.id)
            ).fetchall()
            result.append({
                **_build_order_out(o, [
                    {'product_id': r.product_id, 'product_name': r.product_name,
                     'quantity': r.quantity, 'unit_price': r.unit_price}
                    for r in line_rows
                ])
            })
    return result
