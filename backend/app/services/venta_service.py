"""Ventas. Colección NUEVA `Ventas` (se crea sola al registrar la primera venta).

Por qué existe: Productos solo guarda el estado ACTUAL (precio/stock). Una venta necesita guardar
una "foto" histórica (nombre y precio al momento de vender), porque el precio puede cambiar después.
Relación: items[].producto_id (ObjectId) -> Productos._id. Productos solo cambia en `stock` ($inc).
"""
import logging
from datetime import datetime, timezone
from typing import Optional

from bson import ObjectId
from pymongo.errors import PyMongoError

from app.database.connection import get_productos, get_ventas
from app.errors import BusinessRuleError, ConflictError, NotFoundError
from app.schemas.venta import VentaCreate
from app.services.producto_service import ACTIVOS, a_float, a_int
from app.utils.objectid import parse_object_id

logger = logging.getLogger("pos.ventas")


def _fecha(f: datetime) -> datetime:
    return f.replace(tzinfo=timezone.utc) if f.tzinfo is None else f


def serializar(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]), "folio": doc.get("folio", ""), "fecha": _fecha(doc["fecha"]),
        "items": [{"producto_id": str(i["producto_id"]), "nombre": i["nombre"], "precio": a_float(i["precio"]),
                   "cantidad": int(i["cantidad"]), "subtotal": a_float(i["subtotal"])} for i in doc.get("items", [])],
        "total": a_float(doc.get("total")), "recibido": doc.get("recibido"), "cambio": doc.get("cambio"),
        "vendedor": doc.get("vendedor"),
    }


def crear(data: VentaCreate, vendedor: Optional[dict] = None) -> dict:
    # 1) Unir líneas repetidas del mismo producto
    cantidades: dict = {}
    for it in data.items:
        oid = parse_object_id(it.producto_id)
        cantidades[oid] = cantidades.get(oid, 0) + it.cantidad

    # 2) Leer productos reales y validar (precio y stock vienen de MongoDB, no del cliente)
    productos = get_productos()
    docs = {d["_id"]: d for d in productos.find({"_id": {"$in": list(cantidades)}, **ACTIVOS})}
    lineas = []
    for oid, cant in cantidades.items():
        d = docs.get(oid)
        if d is None:
            raise NotFoundError("Uno de los productos ya no existe o está desactivado.")
        nombre, precio, stock = d.get("nombre", ""), round(a_float(d.get("precio")), 2), a_int(d.get("stock"))
        if precio <= 0:
            raise BusinessRuleError(f"El producto «{nombre}» no tiene un precio válido.")
        if cant > stock:
            raise ConflictError(f"Stock insuficiente de «{nombre}». Disponible: {stock}.")
        lineas.append({"producto_id": oid, "nombre": nombre, "precio": precio,
                       "cantidad": cant, "subtotal": round(precio * cant, 2)})

    total = round(sum(l["subtotal"] for l in lineas), 2)
    recibido: Optional[float] = data.recibido
    if recibido is not None and recibido < total:
        raise BusinessRuleError("El monto recibido es menor al total de la venta.")

    # 3) Descontar stock de forma atómica por producto; si algo falla se revierte lo ya descontado
    aplicados = []
    try:
        for l in lineas:
            res = productos.update_one(
                {"_id": l["producto_id"], **ACTIVOS, "stock": {"$gte": l["cantidad"]}},
                {"$inc": {"stock": -l["cantidad"]}})
            if res.modified_count == 0:
                raise ConflictError(f"Stock insuficiente de «{l['nombre']}» (otra venta se adelantó). "
                                    "Actualiza la pantalla e intenta de nuevo.")
            aplicados.append(l)
        venta_id = ObjectId()
        venta = {"_id": venta_id, "folio": str(venta_id)[-6:].upper(), "fecha": datetime.now(timezone.utc),
                 "items": lineas, "total": total, "recibido": recibido,
                 "cambio": round(recibido - total, 2) if recibido is not None else None,
                 "vendedor": vendedor["nombre"] if vendedor else None,
                 "vendedor_id": ObjectId(vendedor["id"]) if vendedor else None}
        get_ventas().insert_one(venta)
    except Exception:
        for l in aplicados:
            try:
                productos.update_one({"_id": l["producto_id"]}, {"$inc": {"stock": l["cantidad"]}})
            except PyMongoError:
                logger.error("No se pudo revertir el stock de %s", l["producto_id"])
        raise
    return serializar(venta)


def listar(skip: int = 0, limit: int = 100) -> list:
    return [serializar(d) for d in get_ventas().find().sort("fecha", -1).skip(skip).limit(limit)]


def obtener(venta_id: str) -> dict:
    doc = get_ventas().find_one({"_id": parse_object_id(venta_id)})
    if not doc:
        raise NotFoundError("La venta no existe.")
    return serializar(doc)


def resumen_hoy() -> dict:
    inicio = datetime.now().astimezone().replace(hour=0, minute=0, second=0, microsecond=0).astimezone(timezone.utc)
    docs = list(get_ventas().find({"fecha": {"$gte": inicio}}, {"total": 1}))
    return {"cantidad": len(docs), "total": round(sum(a_float(d.get("total")) for d in docs), 2)}
