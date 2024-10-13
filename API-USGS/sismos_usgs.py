
from datetime import datetime, timedelta
import requests
from db import SessionLocal, SismoDB
from utils import calcular_distancia, determinar_intensidad
import asyncio

# Coordenadas de Toluca
TOLUCA_LAT = 19.2977
TOLUCA_LON = -99.6540

def obtener_sismos_usgs():
    """
    Obtiene sismos en México en tiempo real utilizando la API de USGS.
    Retorna una lista de sismos.
    """
    endtime = datetime.utcnow()
    starttime = endtime - timedelta(minutes=1)  # Últimos 1 minuto para simular tiempo real

    params = {
        "format": "geojson",
        "starttime": starttime.strftime("%Y-%m-%dT%H:%M:%S"),
        "endtime": endtime.strftime("%Y-%m-%dT%H:%M:%S"),
        "minmagnitude": 4.0,
        "maxlatitude": 33.0,
        "minlatitude": 14.0,
        "maxlongitude": -86.0,
        "minlongitude": -118.0
    }

    url = "https://earthquake.usgs.gov/fdsnws/event/1/query"

    try:
        response = requests.get(url, params=params)
        response.raise_for_status()
        data = response.json()

        sismos = data.get('features', [])
        return sismos

    except Exception as e:
        print(f"Error al obtener sismos de USGS: {e}")
        return []

async def procesar_alerta(sismo):
    """
    Procesa y envía una alerta si el sismo cumple con los criterios.
    """
    from main import manager, AlertaSismo, Sismo  # Importación circular, manejar con cuidado

    distancia = calcular_distancia(TOLUCA_LAT, TOLUCA_LON, sismo.latitud_epicentro, sismo.longitud_epicentro)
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
        await manager.broadcast_alert(alerta)

def actualizar_sismos_usgs():
    """
    Actualiza la base de datos con nuevos sismos de USGS y emite alertas.
    """
    sismos = obtener_sismos_usgs()
    db = SessionLocal()
    try:
        for sismo in sismos:
            properties = sismo['properties']
            geometry = sismo['geometry']

            magnitud = properties.get('mag', 0.0)
            fecha_hora = datetime.utcfromtimestamp(properties.get('time', 0) / 1000)
            epicentro = geometry.get('coordinates', [0, 0, 0])
            longitud_epicentro = epicentro[0]
            latitud_epicentro = epicentro[1]
            profundidad = epicentro[2]

            # Verificar si el sismo ya existe en la base de datos
            existe = db.query(SismoDB).filter(
                SismoDB.fecha_hora == fecha_hora,
                SismoDB.latitud_epicentro == latitud_epicentro,
                SismoDB.longitud_epicentro == longitud_epicentro
            ).first()

            if not existe:
                nuevo_sismo = SismoDB(
                    magnitud=magnitud,
                    fecha_hora=fecha_hora,
                    latitud_epicentro=latitud_epicentro,
                    longitud_epicentro=longitud_epicentro,
                    profundidad=profundidad,
                    fuente='USGS'
                )
                db.add(nuevo_sismo)
                db.commit()

                # Crear objeto Sismo para la alerta
                sismo_obj = sismo(
                    magnitud=magnitud,
                    fecha_hora=fecha_hora,
                    latitud_epicentro=latitud_epicentro,
                    longitud_epicentro=longitud_epicentro,
                    profundidad=profundidad,
                    fuente='USGS'
                )

                # Ejecutar la alerta de manera asíncrona
                asyncio.run(procesar_alerta(nuevo_sismo))
    except Exception as e:
        db.rollback()
        print(f"Error al actualizar sismos USGS: {e}")
    finally:
        db.close()
