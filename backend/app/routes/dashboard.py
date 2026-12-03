from fastapi import APIRouter, Depends

from app.deps import usuario_actual
from app.schemas.dashboard import EstadisticasOut
from app.services import producto_service, venta_service

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"], dependencies=[Depends(usuario_actual)])


@router.get("/estadisticas", response_model=EstadisticasOut, summary="Indicadores del dashboard")
def estadisticas():
    data = producto_service.estadisticas()
    data["ventas_hoy"] = venta_service.resumen_hoy()
    return data
