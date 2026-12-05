"""Reset the database to seed data. Run via: uv run python backend/seed.py"""
import json
from pathlib import Path
from sqlalchemy import delete
from backend.app.db import engine
from backend.app.models import metadata, products, orders, order_lines

_seed_file = Path(__file__).parent.parent / "seed" / "seed-products.json"


def run_seed():
    metadata.create_all(engine)
    with engine.begin() as conn:
        # Clear in FK order
        conn.execute(delete(order_lines))
        conn.execute(delete(orders))
        conn.execute(delete(products))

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
    print(f"Seeded {len(rows)} products. Orders cleared.")


if __name__ == "__main__":
    run_seed()
