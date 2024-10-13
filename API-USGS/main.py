from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends, HTTPException
from typing import List, Dict
from pydantic import BaseModel
from datetime import datetime
from db import SessionLocal, SismoDB
from sqlalchemy.orm import Session
from utils import calcular_distancia, determinar_intensidad
from apscheduler.schedulers.background import BackgroundScheduler
from sismos_usgs import actualizar_sismos_usgs
from scheduler import iniciar_scheduler
import threading
import asyncio
import json

app = FastAPI(title="API de Alertas Sísmicas USGS para Toluca")

@app.get("/")
def read_root():
    return {"mensaje": "Bienvenido a la API de Alertas Sísmicas SSN para Toluca."}

# Pydantic Models
class Sismo(BaseModel):
    magnitud: float
    fecha_hora: datetime
    latitud_epicentro: float
    longitud_epicentro: float
    profundidad: float
    fuente: str

    class Config:
        orm_mode = True

class AlertaSismo(BaseModel):
    sismo: Sismo
    distancia_km: float
    intensidad: str

# Dependencia para la sesión de la base de datos
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Clase para gestionar conexiones de WebSocket
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        print(f"Conexión establecida: {websocket.client}")

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)
        print(f"Conexión cerrada: {websocket.client}")

    async def send_alert(self, websocket: WebSocket, alert: AlertaSismo):
        await websocket.send_text(alert.json())

    async def broadcast_alert(self, alert: AlertaSismo):
        for connection in self.active_connections:
            await self.send_alert(connection, alert)

manager = ConnectionManager()

# Endpoint de WebSocket para recibir alertas
@app.websocket("/ws/alertas")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # Puedes implementar lógica para recibir datos adicionales si es necesario
            # Por ahora, simplemente confirma la conexión
            await websocket.send_text(json.dumps({"message": "Conexión WebSocket establecida para recibir alertas USGS."}))
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        manager.disconnect(websocket)
        print(f"Error en WebSocket USGS: {e}")

# Endpoint para obtener sismos desde USGS
@app.get("/sismos/usgs", response_model=List[Sismo])
def obtener_sismos_usgs_endpoint(db: Session = Depends(get_db)):
    sismos = db.query(SismoDB).filter(SismoDB.fuente == 'USGS').all()
    return sismos

# Endpoint para obtener alertas de sismos vía REST (opcional)
@app.get("/alertas/usgs", response_model=List[AlertaSismo])
def obtener_alertas_usgs(lat_usuario: float, lon_usuario: float, magnitud_min: float = 5.5, db: Session = Depends(get_db)):
    sismos = db.query(SismoDB).filter(SismoDB.fuente == 'USGS', SismoDB.magnitud >= magnitud_min).all()
    alertas = []
    for sismo in sismos:
        distancia = calcular_distancia(lat_usuario, lon_usuario, sismo.latitud_epicentro, sismo.longitud_epicentro)
        intensidad = determinar_intensidad(sismo.magnitud, distancia)
        if intensidad >= 5.5:
            alerta = AlertaSismo(
                sismo=Sismo(
                    magnitud=sismo.magnitud,
                    fecha_hora=sismo.fecha_hora,
                    latitud_epicentro=sismo.latitud_epicentro,
                    longitud_epicentro=sismo.longitud_epicentro,
                    profundidad=sismo.profundidad,
                    fuente=sismo.fuente
                ),
                distancia_km=distancia,
                intensidad=intensidad
            )
            alertas.append(alerta)
    if not alertas:
        raise HTTPException(status_code=404, detail="No se encontraron alertas de sismos USGS para los criterios proporcionados.")
    return alertas

# Endpoint para determinar la intensidad de un sismo específico
@app.get("/intensidad/usgs")
def obtener_intensidad_usgs(lat_usuario: float, lon_usuario: float, magnitud: float, lat_epicentro: float, lon_epicentro: float):
    distancia = calcular_distancia(lat_usuario, lon_usuario, lat_epicentro, lon_epicentro)
    intensidad = determinar_intensidad(magnitud, distancia)
    return {"intensidad": intensidad, "distancia_km": distancia}

# Endpoint para obtener todos los sismos USGS (para fines de depuración)
@app.get("/sismos", response_model=List[Sismo])
def listar_sismos_usgs(db: Session = Depends(get_db)):
    sismos = db.query(SismoDB).filter(SismoDB.fuente == 'USGS').all()
    return sismos

# Iniciar el scheduler en un hilo separado al arrancar la aplicación
@app.on_event("startup")
def iniciar_tareas():
    scheduler_thread = threading.Thread(target=iniciar_scheduler, daemon=True)
    scheduler_thread.start()
