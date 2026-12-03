from typing import List

from fastapi import APIRouter, Depends

from app.deps import requiere_admin, usuario_actual
from app.schemas.usuario import UsuarioCreate, UsuarioOut, UsuarioUpdate
from app.services import usuario_service as svc

# Todo este módulo es solo para administradores
router = APIRouter(prefix="/api/usuarios", tags=["Usuarios (admin)"], dependencies=[Depends(requiere_admin)])


@router.get("", response_model=List[UsuarioOut], summary="Listar usuarios")
def listar():
    return svc.listar()


@router.post("", response_model=UsuarioOut, status_code=201, summary="Crear usuario")
def crear(data: UsuarioCreate):
    return svc.crear(data)


@router.put("/{usuario_id}", response_model=UsuarioOut, summary="Editar rol, estado, nombre o contraseña")
def actualizar(usuario_id: str, data: UsuarioUpdate, actor: dict = Depends(usuario_actual)):
    return svc.actualizar(usuario_id, data, actor["id"])
