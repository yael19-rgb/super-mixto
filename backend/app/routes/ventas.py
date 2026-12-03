from typing import List

from fastapi import APIRouter, Depends, Query

from app.deps import usuario_actual
from app.schemas.venta import VentaCreate, VentaOut
from app.services import venta_service as svc

# Cualquier usuario con sesión puede vender y consultar ventas
router = APIRouter(prefix="/api/ventas", tags=["Ventas"], dependencies=[Depends(usuario_actual)])


@router.post("", response_model=VentaOut, status_code=201, summary="Registrar venta y descontar stock")
def crear(data: VentaCreate, user: dict = Depends(usuario_actual)):
    return svc.crear(data, user)


@router.get("", response_model=List[VentaOut], summary="Historial de ventas (más recientes primero)")
def listar(skip: int = Query(0, ge=0), limit: int = Query(100, ge=1, le=500)):
    return svc.listar(skip, limit)


@router.get("/{venta_id}", response_model=VentaOut, summary="Detalle de una venta")
def obtener(venta_id: str):
    return svc.obtener(venta_id)
