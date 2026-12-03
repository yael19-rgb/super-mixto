"""Conexión perezosa y compartida a MongoDB Atlas (Papeleria.Productos y Papeleria.Ventas)."""
import logging

from pymongo import MongoClient
from pymongo.errors import PyMongoError

from app.config import settings
from app.errors import DatabaseUnavailableError

logger = logging.getLogger("pos.db")
_client = None


def get_client() -> MongoClient:
    global _client
    if _client is None:
        if not settings.mongodb_uri or "USUARIO:PASSWORD" in settings.mongodb_uri:
            raise DatabaseUnavailableError(
                "MONGODB_URI no está configurada. Edita backend/.env con tu URI real de MongoDB Atlas.")
        try:
            _client = MongoClient(settings.mongodb_uri, serverSelectionTimeoutMS=5000, appname="pos-papeleria")
        except PyMongoError as exc:
            logger.error("No se pudo crear el cliente de MongoDB: %s", exc)
            raise DatabaseUnavailableError(
                "No se pudo resolver el servidor de MongoDB (posible problema de DNS o de la URI). "
                "Revisa la consola del backend.") from exc
    return _client


def get_productos():
    return get_client()[settings.mongodb_database][settings.mongodb_collection]


def get_ventas():
    return get_client()[settings.mongodb_database][settings.mongodb_collection_ventas]


def get_usuarios():
    return get_client()[settings.mongodb_database][settings.mongodb_collection_usuarios]


def ping() -> None:
    get_client().admin.command("ping")


def close_client() -> None:
    global _client
    if _client is not None:
        _client.close()
        _client = None
