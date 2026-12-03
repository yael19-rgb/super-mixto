"""Errores de dominio. main.py los convierte en respuestas JSON con el código HTTP adecuado."""


class ServiceError(Exception):
    status_code = 400

    def __init__(self, message: str):
        super().__init__(message)
        self.message = message


class InvalidIdError(ServiceError):
    status_code = 400


class NotFoundError(ServiceError):
    status_code = 404


class ConflictError(ServiceError):
    status_code = 409


class BusinessRuleError(ServiceError):
    status_code = 422


class DatabaseUnavailableError(ServiceError):
    status_code = 503


class AuthError(ServiceError):
    status_code = 401


class ForbiddenError(ServiceError):
    status_code = 403


class TooManyRequestsError(ServiceError):
    status_code = 429


class ConfigError(ServiceError):
    status_code = 500
