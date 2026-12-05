"""Auto-seed the database on first run if products table is empty."""
import json
from pathlib import Path
from sqlalchemy import select
from .db import engine
from .models import products

_seed_file = Path(__file__).parent.parent.parent / "seed" / "seed-products.json"


def seed_if_empty():
    with engine.begin() as conn:
        count = conn.execute(select(products)).fetchone()
        if count is not None:
            return  # already seeded

        data = json.loads(_seed_file.read_text(encoding="utf-8"))
        rows = [
            {
                "id": p["id"],
                "name": p["name"],
                "category": p["category"],
                "grade": p["grade"],
                "battery": p["battery"],
                "price": p["price"],
                "stock": p["stock"],
                "description": p.get("description"),
                "photo": p.get("image"),
            }
            for p in data["products"]
        ]
        conn.execute(products.insert(), rows)


seed_if_empty()
