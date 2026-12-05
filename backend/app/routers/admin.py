"""Admin router — products CRUD, orders list/status, images list."""
import os
from pathlib import Path
from typing import Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import select, update, delete
from ..db import engine
from ..models import products as products_table, orders as orders_table, order_lines as lines_table

router = APIRouter(prefix="/admin", tags=["admin"])

_SEED_IMAGES_DIR = Path(__file__).parent.parent.parent.parent / "seed" / "images"


# ── schemas ───────────────────────────────────────────────────────────────────

class ProductIn(BaseModel):
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int = 0
    description: Optional[str] = None
    photo: Optional[str] = None


class ProductOut(BaseModel):
    id: str
    name: str
    category: str
    grade: str
    battery: Optional[int]
    price: int
    stock: int
    description: Optional[str]
    photo: Optional[str]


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


class StatusIn(BaseModel):
    status: str


VALID_STATUSES = {"New", "Shipping", "Completed", "Cancelled"}


# ── helpers ───────────────────────────────────────────────────────────────────

def _row(r) -> dict:
    return dict(r._mapping)


# ── images ────────────────────────────────────────────────────────────────────

@router.get("/images")
def list_images() -> list[str]:
    """Return available image filenames from seed/images/."""
    if not _SEED_IMAGES_DIR.exists():
        return []
    return sorted(
        f"images/{f.name}"
        for f in _SEED_IMAGES_DIR.iterdir()
        if f.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}
    )


# ── products ──────────────────────────────────────────────────────────────────

@router.get("/products", response_model=list[ProductOut])
def list_products():
    with engine.connect() as conn:
        rows = conn.execute(select(products_table)).fetchall()
    return [_row(r) for r in rows]


@router.post("/products", response_model=ProductOut, status_code=201)
def create_product(data: ProductIn):
    import uuid
    new_id = "p" + uuid.uuid4().hex[:7]
    row = {
        "id": new_id,
        "name": data.name,
        "category": data.category,
        "grade": data.grade,
        "battery": data.battery,
        "price": data.price,
        "stock": data.stock,
        "description": data.description,
        "photo": data.photo,
    }
    with engine.begin() as conn:
        conn.execute(products_table.insert().values(**row))
    return row


@router.put("/products/{product_id}", response_model=ProductOut)
def update_product(product_id: str, data: ProductIn):
    with engine.begin() as conn:
        row = conn.execute(
            select(products_table).where(products_table.c.id == product_id)
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Product not found")
        conn.execute(
            update(products_table)
            .where(products_table.c.id == product_id)
            .values(**data.model_dump())
        )
        updated = conn.execute(
            select(products_table).where(products_table.c.id == product_id)
        ).fetchone()
    return _row(updated)


@router.delete("/products/{product_id}", status_code=204)
def delete_product(product_id: str):
    with engine.begin() as conn:
        row = conn.execute(
            select(products_table).where(products_table.c.id == product_id)
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Product not found")
        # Remove order lines referencing this product first
        conn.execute(
            delete(lines_table).where(lines_table.c.product_id == product_id)
        )
        conn.execute(
            delete(products_table).where(products_table.c.id == product_id)
        )


# ── orders ────────────────────────────────────────────────────────────────────

@router.get("/orders", response_model=list[OrderOut])
def list_orders():
    with engine.connect() as conn:
        order_rows = conn.execute(
            select(orders_table).order_by(orders_table.c.created_at.desc())
        ).fetchall()
        result = []
        for o in order_rows:
            line_rows = conn.execute(
                select(lines_table, products_table.c.name.label("product_name"))
                .join(products_table, lines_table.c.product_id == products_table.c.id)
                .where(lines_table.c.order_id == o.id)
            ).fetchall()
            lines = [
                {
                    "product_id": r.product_id,
                    "product_name": r.product_name,
                    "quantity": r.quantity,
                    "unit_price": r.unit_price,
                }
                for r in line_rows
            ]
            result.append({
                **_row(o),
                "created_at": str(o.created_at) if o.created_at else None,
                "lines": lines,
            })
    return result


@router.patch("/orders/{order_id}/status", response_model=OrderOut)
def update_order_status(order_id: int, body: StatusIn):
    if body.status not in VALID_STATUSES:
        raise HTTPException(status_code=422, detail=f"Invalid status: {body.status}")

    with engine.begin() as conn:
        order_row = conn.execute(
            select(orders_table).where(orders_table.c.id == order_id)
        ).fetchone()
        if not order_row:
            raise HTTPException(status_code=404, detail="Order not found")

        old_status = order_row.status
        conn.execute(
            update(orders_table)
            .where(orders_table.c.id == order_id)
            .values(status=body.status)
        )

        # Cancelled -> restore stock
        if body.status == "Cancelled" and old_status != "Cancelled":
            line_rows = conn.execute(
                select(lines_table).where(lines_table.c.order_id == order_id)
            ).fetchall()
            for line in line_rows:
                conn.execute(
                    update(products_table)
                    .where(products_table.c.id == line.product_id)
                    .values(stock=products_table.c.stock + line.quantity)
                )

        # Un-cancel: deduct stock back
        if old_status == "Cancelled" and body.status != "Cancelled":
            line_rows = conn.execute(
                select(lines_table).where(lines_table.c.order_id == order_id)
            ).fetchall()
            for line in line_rows:
                conn.execute(
                    update(products_table)
                    .where(products_table.c.id == line.product_id)
                    .values(stock=products_table.c.stock - line.quantity)
                )

        updated_order = conn.execute(
            select(orders_table).where(orders_table.c.id == order_id)
        ).fetchone()
        line_rows = conn.execute(
            select(lines_table, products_table.c.name.label("product_name"))
            .join(products_table, lines_table.c.product_id == products_table.c.id)
            .where(lines_table.c.order_id == order_id)
        ).fetchall()

    lines = [
        {
            "product_id": r.product_id,
            "product_name": r.product_name,
            "quantity": r.quantity,
            "unit_price": r.unit_price,
        }
        for r in line_rows
    ]
    return {
        **_row(updated_order),
        "created_at": str(updated_order.created_at) if updated_order.created_at else None,
        "lines": lines,
    }


# ── overview (bonus) ──────────────────────────────────────────────────────────

@router.get("/overview")
def overview():
    with engine.connect() as conn:
        all_orders = conn.execute(select(orders_table)).fetchall()
        revenue = sum(
            o.total for o in all_orders if o.status != "Cancelled"
        )
        order_count = len(all_orders)
        low_stock = conn.execute(
            select(products_table).where(products_table.c.stock <= 3)
        ).fetchall()
    return {
        "revenue": revenue,
        "order_count": order_count,
        "low_stock": [_row(p) for p in low_stock],
    }
