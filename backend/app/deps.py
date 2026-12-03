"""Dependencias de FastAPI para proteger rutas por sesión y por rol."""
from typing import Optional

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.errors import AuthError, ForbiddenError
from app.security import decode_token
from app.services import usuario_service

_bearer = HTTPBearer(auto_error=False)


def usuario_actual(cred: Optional[HTTPAuthorizationCredentials] = Depends(_bearer)) -> dict:
    if cred is None or cred.scheme.lower() != "bearer":
        raise AuthError("Debes iniciar sesión.")
    claims = decode_token(cred.credentials)
    return usuario_service.obtener_activo(claims["sub"])


def requiere_admin(user: dict = Depends(usuario_actual)) -> dict:
    if user["rol"] != "admin":
        raise ForbiddenError("No tienes permiso para realizar esta acción.")
    return user
