"""SQLAlchemy Core table definitions."""
from sqlalchemy import (
    Table, Column, Integer, String, Text, Enum, DateTime,
    ForeignKey, func
)
from .db import metadata

products = Table(
    "products",
    metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", Enum("laptop", "dien-thoai", "may-tinh-bang", "phu-kien", name="category_enum"), nullable=False),
    Column("grade", Enum("A", "B", "C", "Parts", name="grade_enum"), nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False, default=0),
    Column("description", Text, nullable=True),
    Column("photo", String, nullable=True),
)

orders = Table(
    "orders",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_code", String, nullable=False, unique=True),
    Column("customer_name", String, nullable=False),
    Column("customer_phone", String, nullable=False),
    Column("customer_email", String, nullable=False),
    Column("customer_address", Text, nullable=False),
    Column("shipping_fee", Integer, nullable=False, default=0),
    Column("total", Integer, nullable=False),
    Column("status", Enum("New", "Shipping", "Completed", "Cancelled", name="status_enum"), nullable=False, default="New"),
    Column("created_at", DateTime, server_default=func.now()),
)

order_lines = Table(
    "order_lines",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, ForeignKey("orders.id"), nullable=False),
    Column("product_id", String, ForeignKey("products.id"), nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)
