from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.product import Product
from dotenv import load_dotenv
import qrcode
import os

load_dotenv()

router = APIRouter()

QR_DIR = "static/qrcodes"

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000").rstrip("/")

@router.post("/generate/{product_id}")
def generate_qr(
    product_id: int,
    request: Request,
    db: Session = Depends(get_db),
):

    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # ← Points to your IP so phone can open it
    qr_url = f"{FRONTEND_URL}/try/{product_id}"

    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=10,
        border=4,
    )
    qr.add_data(qr_url)
    qr.make(fit=True)

    img = qr.make_image(fill_color="black", back_color="white")

    os.makedirs(QR_DIR, exist_ok=True)
    file_name   = f"product_{product_id}.png"
    file_path   = os.path.join(QR_DIR, file_name)
    img.save(file_path)

    product.qr_code_url = f"/static/qrcodes/{file_name}"
    db.commit()
    db.refresh(product)

    backend_base_url = str(request.base_url).rstrip("/")

    return {
        "message"     : "QR Code generated successfully",
        "product_id"  : product_id,
        "qr_code_url" : f"{backend_base_url}/static/qrcodes/{file_name}",
        "scans_to"    : qr_url
    }


@router.get(
    "/view/{product_id}",
    response_class=FileResponse,
    responses={
        200: {
            "description": "QR code image",
            "content": {"image/png": {}},
        },
        404: {"description": "QR not found"},
    },
)
def view_qr(product_id: int):
    file_path = f"{QR_DIR}/product_{product_id}.png"
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="QR not found, generate it first")
    return FileResponse(file_path, media_type="image/png")
