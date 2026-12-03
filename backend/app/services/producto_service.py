"""Lógica de negocio sobre Papeleria.Productos.

Estructura real respetada: { _id: ObjectId, nombre: String, precio: Mixed, stock: Int32 }.
- `precio` es Mixed (hay enteros y decimales): siempre se normaliza a float al leer.
- `activo` NO existe en los documentos actuales: un documento sin ese campo se considera activo.
  Solo se escribe `activo: false` cuando se desactiva un producto.
"""
import re
from typing import Optional

from bson import Decimal128
from pymongo import ReturnDocument

from app.config import settings
from app.database.connection import get_productos
from app.errors import BusinessRuleError, ConflictError, NotFoundError
from app.schemas.producto import ProductoCreate, ProductoUpdate
from app.utils.objectid import parse_object_id

ACTIVOS = {"activo": {"$ne": False}}  # incluye documentos que no tienen el campo
COLLATION = {"locale": "es", "strength": 2}  # orden sin distinguir mayúsculas/acentos


def a_float(v) -> float:
    if isinstance(v, bool):
        return 0.0
    if isinstance(v, (int, float)):
        return float(v)
    if isinstance(v, Decimal128):
        return float(v.to_decimal())
    try:
        return float(str(v).replace(",", "."))
    except (TypeError, ValueError):
        return 0.0


def a_int(v) -> int:
    try:
        return int(a_float(v))
    except (OverflowError, ValueError):
        return 0


def estado_stock(stock: int) -> str:
    if stock <= 0:
        return "sin_stock"
    if stock <= settings.low_stock_threshold:
        return "bajo"
    return "suficiente"


def serializar(doc: dict) -> dict:
    stock = a_int(doc.get("stock"))
    return {"id": str(doc["_id"]), "nombre": doc.get("nombre", ""),
            "precio": round(a_float(doc.get("precio")), 2), "stock": stock,
            "estado": estado_stock(stock), "activo": doc.get("activo", True) is not False}


def _filtro_nombre_exacto(nombre: str) -> dict:
    return {"nombre": {"$regex": f"^{re.escape(nombre)}$", "$options": "i"}}


def listar(buscar: Optional[str] = None, estado: Optional[str] = None,
           incluir_inactivos: bool = False, skip: int = 0, limit: int = 500) -> list:
    filtro: dict = {} if incluir_inactivos else dict(ACTIVOS)
    if buscar and buscar.strip():
        filtro["nombre"] = {"$regex": re.escape(buscar.strip()), "$options": "i"}
    umbral = settings.low_stock_threshold
    if estado == "sin_stock":
        filtro["stock"] = {"$lte": 0}
    elif estado == "bajo":
        filtro["stock"] = {"$gt": 0, "$lte": umbral}
    elif estado == "suficiente":
        filtro["stock"] = {"$gt": umbral}
    cursor = get_productos().find(filtro).collation(COLLATION).sort("nombre", 1).skip(skip).limit(limit)
    return [serializar(d) for d in cursor]


def obtener(producto_id: str) -> dict:
    doc = get_productos().find_one({"_id": parse_object_id(producto_id)})
    if not doc:
        raise NotFoundError("El producto no existe.")
    return serializar(doc)


def crear(data: ProductoCreate) -> dict:
    col = get_productos()
    if col.find_one({**_filtro_nombre_exacto(data.nombre), **ACTIVOS}, {"_id": 1}):
        raise ConflictError(f"Ya existe un producto llamado «{data.nombre}».")
    # Se inserta con la MISMA estructura de los documentos existentes (sin campos extra).
    doc = {"nombre": data.nombre, "precio": data.precio, "stock": data.stock}
    doc["_id"] = col.insert_one(doc).inserted_id
    return serializar(doc)


def actualizar(producto_id: str, data: ProductoUpdate) -> dict:
    oid = parse_object_id(producto_id)
    cambios = data.model_dump(exclude_none=True)
    if not cambios:
        raise BusinessRuleError("No se envió ningún campo para actualizar.")
    col = get_productos()
    if "nombre" in cambios and col.find_one(
            {"_id": {"$ne": oid}, **_filtro_nombre_exacto(cambios["nombre"]), **ACTIVOS}, {"_id": 1}):
        raise ConflictError(f"Ya existe otro producto llamado «{cambios['nombre']}».")
    doc = col.find_one_and_update({"_id": oid}, {"$set": cambios}, return_document=ReturnDocument.AFTER)
    if not doc:
        raise NotFoundError("El producto no existe.")
    return serializar(doc)


def eliminar(producto_id: str, definitivo: bool = False) -> dict:
    """Por defecto DESACTIVA (activo=false) para conservar el historial de ventas."""
    oid = parse_object_id(producto_id)
    col = get_productos()
    if definitivo:
        if col.delete_one({"_id": oid}).deleted_count == 0:
            raise NotFoundError("El producto no existe.")
        return {"mensaje": "Producto eliminado definitivamente.", "id": producto_id}
    if col.update_one({"_id": oid}, {"$set": {"activo": False}}).matched_count == 0:
        raise NotFoundError("El producto no existe.")
    return {"mensaje": "Producto desactivado.", "id": producto_id}


def estadisticas() -> dict:
    docs = list(get_productos().find(ACTIVOS, {"precio": 1, "stock": 1}))
    stocks = [a_int(d.get("stock")) for d in docs]
    umbral = settings.low_stock_threshold
    return {
        "total_productos": len(docs),
        "con_stock": sum(1 for s in stocks if s > 0),
        "stock_bajo": sum(1 for s in stocks if 0 < s <= umbral),
        "sin_stock": sum(1 for s in stocks if s <= 0),
        "unidades_totales": sum(s for s in stocks if s > 0),
        "valor_inventario": round(sum(a_float(d.get("precio")) * max(s, 0) for d, s in zip(docs, stocks)), 2),
        "umbral_stock_bajo": umbral,
    }
