"""FastAPI application entry point."""
from pathlib import Path
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

from .db import engine
from .models import metadata

# Create tables on startup
metadata.create_all(engine)

# Auto-seed on first run
from . import startup  # noqa: E402, F401

app = FastAPI(title="Take Ownership API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve seed images
_seed_dir = Path(__file__).parent.parent.parent / "seed"
app.mount("/static", StaticFiles(directory=str(_seed_dir)), name="static")

from .routers import products as products_router
from .routers import orders as orders_router
from .routers import admin as admin_router
app.include_router(products_router.router, prefix="/api")
app.include_router(orders_router.router, prefix="/api")
app.include_router(admin_router.router, prefix="/api")


@app.get("/api/health")
def health():
    return {"status": "ok"}
