"""Products router — CRUD for /api/products."""
from typing import Optional
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import select, update
from ..db import engine
from ..models import products as products_table

router = APIRouter(prefix="/products", tags=["products"])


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


class ProductIn(BaseModel):
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int = 0
    description: Optional[str] = None
    photo: Optional[str] = None


def row_to_dict(row) -> dict:
    return dict(row._mapping)


@router.get("", response_model=list[ProductOut])
def list_products(
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    grade: Optional[str] = Query(None),
    sort: Optional[str] = Query(None),
):
    stmt = select(products_table)
    if search:
        stmt = stmt.where(products_table.c.name.ilike(f"%{search}%"))
    if category:
        stmt = stmt.where(products_table.c.category == category)
    if grade:
        stmt = stmt.where(products_table.c.grade == grade)
    if sort == "price_asc":
        stmt = stmt.order_by(products_table.c.price.asc())
    elif sort == "price_desc":
        stmt = stmt.order_by(products_table.c.price.desc())
    elif sort == "battery_desc":
        stmt = stmt.order_by(products_table.c.battery.desc())
    with engine.connect() as conn:
        rows = conn.execute(stmt).fetchall()
    return [row_to_dict(r) for r in rows]


@router.get("/{product_id}", response_model=ProductOut)
def get_product(product_id: str):
    stmt = select(products_table).where(products_table.c.id == product_id)
    with engine.connect() as conn:
        row = conn.execute(stmt).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Product not found")
    return row_to_dict(row)


@router.post("", response_model=ProductOut, status_code=201)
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


@router.put("/{product_id}", response_model=ProductOut)
def update_product(product_id: str, data: ProductIn):
    stmt = select(products_table).where(products_table.c.id == product_id)
    with engine.begin() as conn:
        row = conn.execute(stmt).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Product not found")
        conn.execute(
            update(products_table)
            .where(products_table.c.id == product_id)
            .values(**data.model_dump())
        )
        updated = conn.execute(stmt).fetchone()
    return row_to_dict(updated)
