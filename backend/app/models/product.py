from sqlalchemy import Column, Integer, String, Float, JSON
from app.database import Base

class Product(Base):
    __tablename__ = "products"

    id            = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name          = Column(String(255), nullable=False)      # "Ruby Red Lipstick"
    brand         = Column(String(255), nullable=False)      # "GlowCo"
    category      = Column(String(100), nullable=False)      # "lipstick" | "blush" etc.
    description   = Column(String(1000))
    price         = Column(Float)
    image_url     = Column(String(500))
    qr_code_url   = Column(String(500))                      # saved QR image path

    # 🎨 KEY FIELD — stores AR filter settings as JSON
    filter_config = Column(JSON, nullable=False)
    # Example:
    # {
    #   "type": "lipstick",
    #   "color": "#C0392B",
    #   "opacity": 0.6
    # }