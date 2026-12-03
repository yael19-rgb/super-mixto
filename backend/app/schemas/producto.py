from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

Estado = Literal["suficiente", "bajo", "sin_stock"]


def _limpiar_nombre(v):
    if v is None:
        return v
    v = " ".join(v.split())
    if not v:
        raise ValueError("el nombre no puede estar vacío")
    return v


def _redondear(v):
    return None if v is None else round(v, 2)


class ProductoCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    nombre: str = Field(min_length=1, max_length=120)
    precio: float = Field(gt=0, le=1_000_000, allow_inf_nan=False)
    stock: int = Field(default=0, ge=0, le=1_000_000)

    _n = field_validator("nombre")(_limpiar_nombre)
    _p = field_validator("precio")(_redondear)


class ProductoUpdate(BaseModel):
    """Todos los campos son opcionales: solo se modifican los enviados."""
    model_config = ConfigDict(extra="forbid")
    nombre: Optional[str] = Field(default=None, min_length=1, max_length=120)
    precio: Optional[float] = Field(default=None, gt=0, le=1_000_000, allow_inf_nan=False)
    stock: Optional[int] = Field(default=None, ge=0, le=1_000_000)
    activo: Optional[bool] = None

    _n = field_validator("nombre")(_limpiar_nombre)
    _p = field_validator("precio")(_redondear)


class ProductoOut(BaseModel):
    id: str
    nombre: str
    precio: float
    stock: int
    estado: Estado
    activo: bool = True


class Mensaje(BaseModel):
    mensaje: str
    id: str
