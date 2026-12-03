"""Usuarios y autenticación sobre la colección Papeleria.Usuarios (nueva)."""
import time
from datetime import datetime, timezone
from typing import Optional

from pymongo.errors import DuplicateKeyError

from app.database.connection import get_usuarios
from app.errors import (AuthError, BusinessRuleError, ConflictError, InvalidIdError,
                        NotFoundError, TooManyRequestsError)
from app.schemas.usuario import UsuarioCreate, UsuarioUpdate
from app.security import hash_password, verify_password
from app.utils.objectid import parse_object_id

ROLES = ("admin", "usuario")
MAX_INTENTOS = 5
VENTANA_SEG = 15 * 60
_fallos: dict = {}  # usuario -> [timestamps]; en memoria (se reinicia al reiniciar el backend)
_indice_listo = False


def _col(indice: bool = False):
    global _indice_listo
    col = get_usuarios()
    if indice and not _indice_listo:
        col.create_index("usuario", unique=True)
        _indice_listo = True
    return col


def _utc(f: Optional[datetime]) -> Optional[datetime]:
    if f is None:
        return None
    return f.replace(tzinfo=timezone.utc) if f.tzinfo is None else f


def serializar(doc: dict) -> dict:
    rol = doc.get("rol")
    return {"id": str(doc["_id"]), "nombre": doc.get("nombre", ""), "usuario": doc.get("usuario", ""),
            "rol": rol if rol in ROLES else "usuario",  # ante un valor raro, el rol de menor privilegio
            "activo": doc.get("activo", True) is not False,
            "creado": _utc(doc.get("creado")), "ultimo_acceso": _utc(doc.get("ultimo_acceso"))}


# ---------- Anti fuerza bruta ----------
def _revisar_bloqueo(clave: str) -> None:
    ahora = time.time()
    recientes = [t for t in _fallos.get(clave, []) if ahora - t < VENTANA_SEG]
    _fallos[clave] = recientes
    if len(recientes) >= MAX_INTENTOS:
        raise TooManyRequestsError("Demasiados intentos fallidos. Espera unos minutos e inténtalo de nuevo.")


# ---------- Autenticación ----------
def autenticar(usuario: str, password: str) -> dict:
    clave = usuario.strip().lower()
    _revisar_bloqueo(clave)
    col = _col()
    doc = col.find_one({"usuario": clave})
    ok = verify_password(password, doc.get("password_hash") if doc else None)
    if not ok or doc is None or doc.get("activo", True) is False:
        _fallos.setdefault(clave, []).append(time.time())
        raise AuthError("Usuario o contraseña incorrectos.")  # mensaje genérico a propósito
    _fallos.pop(clave, None)
    doc["ultimo_acceso"] = datetime.now(timezone.utc)
    col.update_one({"_id": doc["_id"]}, {"$set": {"ultimo_acceso": doc["ultimo_acceso"]}})
    return serializar(doc)


def obtener_activo(user_id: str) -> dict:
    """Se consulta en cada petición: un cambio de rol o una desactivación aplica de inmediato."""
    try:
        oid = parse_object_id(user_id)
    except InvalidIdError:
        raise AuthError("Sesión inválida. Inicia sesión de nuevo.")
    doc = _col().find_one({"_id": oid})
    if doc is None or doc.get("activo", True) is False:
        raise AuthError("Tu sesión ya no es válida. Inicia sesión de nuevo.")
    return serializar(doc)


# ---------- Administración de usuarios ----------
def listar() -> list:
    return [serializar(d) for d in _col().find().sort("nombre", 1)]


def crear(data: UsuarioCreate) -> dict:
    col = _col(indice=True)
    doc = {"nombre": data.nombre, "usuario": data.usuario.lower(), "password_hash": hash_password(data.password),
           "rol": data.rol, "activo": True, "creado": datetime.now(timezone.utc), "ultimo_acceso": None}
    try:
        doc["_id"] = col.insert_one(doc).inserted_id
    except DuplicateKeyError:
        raise ConflictError(f"El usuario «{doc['usuario']}» ya existe.")
    return serializar(doc)


def actualizar(usuario_id: str, data: UsuarioUpdate, actor_id: str) -> dict:
    oid = parse_object_id(usuario_id)
    cambios = data.model_dump(exclude_none=True)
    if not cambios:
        raise BusinessRuleError("No se envió ningún campo para actualizar.")
    col = _col()
    actual = col.find_one({"_id": oid})
    if actual is None:
        raise NotFoundError("El usuario no existe.")
    pierde_admin = cambios.get("rol", "admin") != "admin" or cambios.get("activo") is False
    if str(oid) == actor_id and pierde_admin:
        raise ConflictError("No puedes quitarte tu propio rol de administrador ni desactivar tu cuenta.")
    if "password" in cambios:
        cambios["password_hash"] = hash_password(cambios.pop("password"))
    col.update_one({"_id": oid}, {"$set": cambios})
    return serializar(col.find_one({"_id": oid}))
