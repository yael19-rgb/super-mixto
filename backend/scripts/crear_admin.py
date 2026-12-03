"""Crea un usuario ADMINISTRADOR en Papeleria.Usuarios.

Uso (desde la carpeta backend, con el entorno virtual activo):
    python -m scripts.crear_admin
"""
import getpass
import sys

from pydantic import ValidationError
from pymongo.errors import PyMongoError

from app.errors import ServiceError
from app.schemas.usuario import UsuarioCreate
from app.services import usuario_service


def main() -> None:
    print("== Crear usuario administrador ==")
    nombre = input("Nombre completo: ").strip()
    usuario = input("Usuario (3-30 caracteres: letras, números, . _ -): ").strip()
    password = getpass.getpass("Contraseña (mínimo 8 caracteres): ")
    if password != getpass.getpass("Repite la contraseña: "):
        print("Las contraseñas no coinciden.")
        sys.exit(1)
    try:
        user = usuario_service.crear(UsuarioCreate(nombre=nombre, usuario=usuario, password=password, rol="admin"))
    except ValidationError as e:
        print("Datos inválidos:")
        for err in e.errors():
            print(f" - {err['loc'][-1]}: {err['msg']}")
        sys.exit(1)
    except ServiceError as e:
        print("Error:", e.message)
        sys.exit(1)
    except PyMongoError as e:
        print("No se pudo comunicar con MongoDB:", e)
        sys.exit(1)
    print(f"Administrador «{user['usuario']}» creado correctamente. Ya puedes iniciar sesión.")


if __name__ == "__main__":
    main()
