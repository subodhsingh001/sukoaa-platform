from typing import Annotated
from fastapi import APIRouter, HTTPException, Query, Response
from app.schemas import Product, ProductInput, ProductPatch
from app.store import products

router = APIRouter(prefix="/products", tags=["Products"])

def find_product(product_id: int):
    product = next((p for p in products if p["id"] == product_id), None)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.get("")
def list_products(
    limit: Annotated[int, Query(ge=1, le=50)] = 10,
    in_stock: bool | None = None,
):
    rows = products if in_stock is None else [
        p for p in products if (p["stock"] > 0) == in_stock
    ]
    return {"data": rows[:limit], "total": len(rows)}

@router.get("/{product_id}", response_model=Product)
def get_product(product_id: int):
    return find_product(product_id)

@router.post("", status_code=201, response_model=Product)
def create_product(product: ProductInput):
    created = {"id": max((p["id"] for p in products), default=0) + 1, **product.model_dump()}
    products.append(created)
    return created

@router.patch("/{product_id}", response_model=Product)
def update_product(product_id: int, changes: ProductPatch):
    product = find_product(product_id)
    product.update(changes.model_dump(exclude_unset=True, exclude_none=True))
    return product

@router.delete("/{product_id}", status_code=204)
def delete_product(product_id: int):
    products.remove(find_product(product_id))
    return Response(status_code=204)
