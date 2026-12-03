from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

Rol = Literal["admin", "usuario"]


def _password_ok(v):
    if v is not None and len(v.encode("utf-8")) > 72:
        raise ValueError("la contraseña es demasiado larga (máximo 72 bytes)")
    return v


def _nombre_ok(v):
    if v is None:
        return v
    v = " ".join(v.split())
    if not v:
        raise ValueError("el nombre no puede estar vacío")
    return v


class LoginIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    usuario: str = Field(min_length=1, max_length=50)
    password: str = Field(min_length=1, max_length=128)


class UsuarioCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    nombre: str = Field(min_length=1, max_length=80)
    usuario: str = Field(pattern=r"^[a-zA-Z0-9._-]{3,30}$")
    password: str = Field(min_length=8, max_length=72)
    rol: Rol = "usuario"

    _n = field_validator("nombre")(_nombre_ok)
    _p = field_validator("password")(_password_ok)


class UsuarioUpdate(BaseModel):
    """Campos opcionales: solo se modifican los enviados. `password` = nueva contraseña."""
    model_config = ConfigDict(extra="forbid")
    nombre: Optional[str] = Field(default=None, min_length=1, max_length=80)
    rol: Optional[Rol] = None
    activo: Optional[bool] = None
    password: Optional[str] = Field(default=None, min_length=8, max_length=72)

    _n = field_validator("nombre")(_nombre_ok)
    _p = field_validator("password")(_password_ok)


class UsuarioOut(BaseModel):
    id: str
    nombre: str
    usuario: str
    rol: Rol
    activo: bool
    creado: Optional[datetime] = None
    ultimo_acceso: Optional[datetime] = None


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    usuario: UsuarioOut
