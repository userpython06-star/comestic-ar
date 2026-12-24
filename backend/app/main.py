from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pathlib import Path
from starlette.exceptions import HTTPException as StarletteHTTPException
from app.database import Base, engine
from app.routes import products, qrcodes
import app.models.product

FRONTEND_BUILD_DIR = Path(__file__).resolve().parents[2] / "frontend" / "build"

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Cosmetics AR API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for local network testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="static"), name="static")

app.include_router(products.router, prefix="/api/products", tags=["Products"])
app.include_router(qrcodes.router, prefix="/api/qr", tags=["QR Codes"])

if FRONTEND_BUILD_DIR.exists():
    app.mount(
        "/frontend-assets",
        StaticFiles(directory=str(FRONTEND_BUILD_DIR)),
        name="frontend-assets",
    )
    app.mount(
        "/mediapipe",
        StaticFiles(directory=str(FRONTEND_BUILD_DIR / "mediapipe")),
        name="mediapipe",
    )
    class SPAStaticFiles(StaticFiles):
        """Serve index.html for unknown paths so React Router routes (e.g. /try/1) work."""

        async def get_response(self, path, scope):
            try:
                return await super().get_response(path, scope)
            except StarletteHTTPException as exc:
                if exc.status_code == 404:
                    return await super().get_response("index.html", scope)
                raise

    app.mount(
        "/",
        SPAStaticFiles(directory=str(FRONTEND_BUILD_DIR), html=True),
        name="frontend",
    )

@app.get("/")
def root():
    index_file = FRONTEND_BUILD_DIR / "index.html"
    if index_file.exists():
        return FileResponse(index_file)
    return {"message": "Cosmetics AR API is running 🚀"}
