import re

from bson import ObjectId

from app.errors import InvalidIdError

_HEX24 = re.compile(r"^[0-9a-fA-F]{24}$")


def parse_object_id(value: str) -> ObjectId:
    """string -> ObjectId, validando el formato (24 caracteres hexadecimales)."""
    if not isinstance(value, str) or not _HEX24.match(value):
        raise InvalidIdError("El identificador no es válido.")
    return ObjectId(value)
