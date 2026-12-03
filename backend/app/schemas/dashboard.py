from pydantic import BaseModel


class VentasHoy(BaseModel):
    cantidad: int
    total: float


class EstadisticasOut(BaseModel):
    total_productos: int
    con_stock: int
    stock_bajo: int
    sin_stock: int
    unidades_totales: int
    valor_inventario: float
    umbral_stock_bajo: int
    ventas_hoy: VentasHoy
