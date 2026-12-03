import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pymongo.errors import PyMongoError

from app.config import settings
from app.database.connection import close_client, ping
from app.errors import ServiceError
from app.routes import auth, dashboard, productos, usuarios, ventas

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("pos")


@asynccontextmanager
async def lifespan(_: FastAPI):
    yield
    close_client()


app = FastAPI(title="POS Papelería API", version="1.0.0",
              description="API REST sobre MongoDB Atlas: Papeleria.Productos (+ Papeleria.Ventas).",
              lifespan=lifespan)

app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_credentials=False,
                   allow_methods=["GET", "POST", "PUT", "DELETE"], allow_headers=["Content-Type", "Authorization"])

app.include_router(productos.router)
app.include_router(ventas.router)
app.include_router(dashboard.router)
app.include_router(auth.router)
app.include_router(usuarios.router)


@app.exception_handler(ServiceError)
async def service_error_handler(_: Request, exc: ServiceError):
    headers = {"WWW-Authenticate": "Bearer"} if exc.status_code == 401 else None
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.message}, headers=headers)


@app.exception_handler(RequestValidationError)
async def validation_handler(_: Request, exc: RequestValidationError):
    msgs = []
    for e in exc.errors():
        campo = ".".join(str(p) for p in e["loc"] if p not in ("body", "query", "path"))
        msgs.append(f"{campo}: {e['msg']}" if campo else e["msg"])
    return JSONResponse(status_code=422, content={"detail": "; ".join(msgs) or "Datos inválidos."})


@app.exception_handler(PyMongoError)
async def mongo_handler(_: Request, exc: PyMongoError):
    logger.error("Error de MongoDB: %s", exc)  # el detalle va al log, no al cliente
    return JSONResponse(status_code=503, content={
        "detail": "No se pudo comunicar con la base de datos. Revisa la URI y el acceso de red en MongoDB Atlas."})


@app.exception_handler(Exception)
async def unhandled_handler(_: Request, exc: Exception):
    logger.exception("Error no controlado: %s", exc)
    return JSONResponse(status_code=500, content={"detail": "Error interno del servidor."})


@app.get("/api/health", tags=["Sistema"], summary="Comprueba la conexión con MongoDB")
def health():
    ping()
    return {"status": "ok", "database": settings.mongodb_database, "collection": settings.mongodb_collection}
