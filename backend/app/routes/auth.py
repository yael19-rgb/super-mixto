from fastapi import APIRouter, Depends

from app.deps import usuario_actual
from app.schemas.usuario import LoginIn, TokenOut, UsuarioOut
from app.security import create_token
from app.services import usuario_service

router = APIRouter(prefix="/api/auth", tags=["Autenticación"])


@router.post("/login", response_model=TokenOut, summary="Iniciar sesión")
def login(data: LoginIn):
    user = usuario_service.autenticar(data.usuario, data.password)
    return {"access_token": create_token(user["id"]), "token_type": "bearer", "usuario": user}


@router.get("/me", response_model=UsuarioOut, summary="Usuario de la sesión actual")
def me(user: dict = Depends(usuario_actual)):
    return user
