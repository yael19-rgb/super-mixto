"""Contraseñas (bcrypt) y tokens JWT."""
from datetime import datetime, timedelta, timezone
from typing import Optional

import bcrypt
import jwt

from app.config import settings
from app.errors import AuthError, ConfigError

ALGORITMO = "HS256"
_DUMMY_HASH = bcrypt.hashpw(b"no-es-una-contrasena", bcrypt.gensalt())


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, hashed: Optional[str]) -> bool:
    """Siempre hace un cálculo bcrypt, exista o no el usuario (evita revelar usuarios por tiempo de respuesta)."""
    pw = password.encode("utf-8")
    if len(pw) > 72 or not hashed:
        bcrypt.checkpw(b"x", _DUMMY_HASH)
        return False
    try:
        return bcrypt.checkpw(pw, hashed.encode("utf-8"))
    except ValueError:
        return False


def _secret() -> str:
    s = settings.jwt_secret
    if len(s) < 32 or s.upper().startswith("CAMBIA"):
        raise ConfigError(
            "JWT_SECRET no está configurado. Genera uno con: "
            "python -c \"import secrets; print(secrets.token_hex(32))\" y ponlo en backend/.env")
    return s


def create_token(user_id: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {"sub": user_id, "iat": now, "exp": now + timedelta(minutes=settings.jwt_expire_minutes)}
    return jwt.encode(payload, _secret(), algorithm=ALGORITMO)


def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, _secret(), algorithms=[ALGORITMO], options={"require": ["exp", "sub"]})
    except jwt.ExpiredSignatureError:
        raise AuthError("Tu sesión expiró. Inicia sesión de nuevo.")
    except jwt.InvalidTokenError:
        raise AuthError("Sesión inválida. Inicia sesión de nuevo.")
