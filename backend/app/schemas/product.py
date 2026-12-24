from pydantic import BaseModel
from typing import Optional, Dict, Any

class FilterConfig(BaseModel):
    type: str                               # "lipstick", "blush", "eyeshadow", "foundation"
    color: str                              # hex e.g. "#C0392B"
    opacity: float = 0.6                    # 0.0 to 1.0
    secondary_color: Optional[str] = None  # for gradients

class ProductCreate(BaseModel):
    name: str
    brand: str
    category: str
    description: Optional[str] = None
    price: Optional[float] = None
    image_url: Optional[str] = None
    filter_config: FilterConfig

class ProductResponse(BaseModel):
    id: int
    name: str
    brand: str
    category: str
    description: Optional[str]
    price: Optional[float]
    image_url: Optional[str]
    qr_code_url: Optional[str]
    filter_config: Dict[str, Any]

    class Config:
        from_attributes = True