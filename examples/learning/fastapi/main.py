from fastapi import FastAPI
from app.routers import health, products

app = FastAPI(
    title="Sukoaa Products API",
    description="A router-based project. Records stay in memory until the app restarts.",
    version="1.0.0",
)
app.include_router(health.router)
app.include_router(products.router)
