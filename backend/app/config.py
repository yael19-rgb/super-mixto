"""Configuración leída de variables de entorno (.env). Nunca se escriben credenciales en el código."""
import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BASE_DIR / ".env")


def _int(name: str, default: int) -> int:
    try:
        return int(os.getenv(name, default))
    except ValueError:
        return default


@dataclass(frozen=True)
class Settings:
    mongodb_uri: str
    mongodb_database: str
    mongodb_collection: str
    mongodb_collection_ventas: str
    mongodb_collection_usuarios: str
    low_stock_threshold: int
    cors_origins: list
    jwt_secret: str
    jwt_expire_minutes: int


settings = Settings(
    mongodb_uri=os.getenv("MONGODB_URI", "").strip(),
    mongodb_database=os.getenv("MONGODB_DATABASE", "Papeleria"),
    mongodb_collection=os.getenv("MONGODB_COLLECTION", "Productos"),
    mongodb_collection_ventas=os.getenv("MONGODB_COLLECTION_VENTAS", "Ventas"),
    mongodb_collection_usuarios=os.getenv("MONGODB_COLLECTION_USUARIOS", "Usuarios"),
    low_stock_threshold=_int("LOW_STOCK_THRESHOLD", 10),
    cors_origins=[o.strip() for o in os.getenv(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") if o.strip()],
    jwt_secret=os.getenv("JWT_SECRET", "").strip(),
    jwt_expire_minutes=_int("JWT_EXPIRE_MINUTES", 480),
)
