from pydantic import BaseModel, Field

class ProductInput(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    price: float = Field(gt=0)
    stock: int = Field(default=0, ge=0)

class ProductPatch(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=120)
    price: float | None = Field(default=None, gt=0)
    stock: int | None = Field(default=None, ge=0)

class Product(ProductInput):
    id: int
