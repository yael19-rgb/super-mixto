from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field


class ItemVenta(BaseModel):
    model_config = ConfigDict(extra="forbid")
    producto_id: str
    cantidad: int = Field(ge=1, le=10_000)


class VentaCreate(BaseModel):
    """El cliente solo envía ids y cantidades; nombre y precio SIEMPRE se toman de MongoDB."""
    model_config = ConfigDict(extra="forbid")
    items: List[ItemVenta] = Field(min_length=1, max_length=100)
    recibido: Optional[float] = Field(default=None, ge=0, le=10_000_000, allow_inf_nan=False)


class ItemVentaOut(BaseModel):
    producto_id: str
    nombre: str
    precio: float
    cantidad: int
    subtotal: float


class VentaOut(BaseModel):
    id: str
    folio: str
    fecha: datetime
    items: List[ItemVentaOut]
    total: float
    recibido: Optional[float] = None
    cambio: Optional[float] = None
    vendedor: Optional[str] = None
