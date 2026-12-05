"""Database engine and table metadata for Take Ownership."""
import os
from pathlib import Path
from sqlalchemy import create_engine, MetaData

# Allow tests to override the DB path via env var
_default_db = Path(__file__).parent.parent.parent / "data" / "shop.db"
DB_PATH = os.environ.get("DB_PATH", str(_default_db))

engine = create_engine(f"sqlite:///{DB_PATH}", connect_args={"check_same_thread": False})
metadata = MetaData()
