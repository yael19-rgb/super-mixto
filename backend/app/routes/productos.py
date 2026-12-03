from typing import List, Literal, Optional

from fastapi import APIRouter, Depends, Query

from app.deps import requiere_admin, usuario_actual
from app.schemas.producto import Mensaje, ProductoCreate, ProductoOut, ProductoUpdate
from app.services import producto_service as svc

# Leer: cualquier usuario con sesión. Crear/editar/eliminar: solo administrador.
router = APIRouter(prefix="/api/productos", tags=["Productos"], dependencies=[Depends(usuario_actual)])
SOLO_ADMIN = [Depends(requiere_admin)]


@router.get("", response_model=List[ProductoOut], summary="Listar / buscar productos")
def listar(buscar: Optional[str] = Query(None, max_length=80, description="Texto a buscar en el nombre"),
           estado: Optional[Literal["suficiente", "bajo", "sin_stock"]] = None,
           incluir_inactivos: bool = False,
           skip: int = Query(0, ge=0), limit: int = Query(500, ge=1, le=1000),
           user: dict = Depends(usuario_actual)):
    ver_inactivos = incluir_inactivos and user["rol"] == "admin"
    return svc.listar(buscar, estado, ver_inactivos, skip, limit)


@router.get("/{producto_id}", response_model=ProductoOut, summary="Obtener un producto")
def obtener(producto_id: str):
    return svc.obtener(producto_id)


@router.post("", response_model=ProductoOut, status_code=201, summary="Crear producto (admin)",
             dependencies=SOLO_ADMIN)
def crear(data: ProductoCreate):
    return svc.crear(data)


@router.put("/{producto_id}", response_model=ProductoOut, summary="Editar producto (admin)",
            dependencies=SOLO_ADMIN)
def actualizar(producto_id: str, data: ProductoUpdate):
    return svc.actualizar(producto_id, data)


@router.delete("/{producto_id}", response_model=Mensaje, summary="Desactivar o eliminar producto (admin)",
               dependencies=SOLO_ADMIN)
def eliminar(producto_id: str, definitivo: bool = Query(False, description="true = borrar el documento")):
    return svc.eliminar(producto_id, definitivo)
