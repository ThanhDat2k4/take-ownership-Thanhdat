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

# Routers will be added in Phase 2
# from .routers import products, orders
# app.include_router(products.router, prefix="/api")
# app.include_router(orders.router, prefix="/api")

@app.get("/api/health")
def health():
    return {"status": "ok"}
