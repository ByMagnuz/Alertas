# api_ssn/sismos_ssn.py
from datetime import datetime
import requests
from bs4 import BeautifulSoup
import pandas as pd
from api_ssn.db import SessionLocal, SismoDB  # Asegúrate de que esta ruta es correcta
from common.utils import calcular_distancia, determinar_intensidad
from common.models import Sismo, AlertaSismo
from common.connection import manager
import asyncio

# Coordenadas de Toluca
TOLUCA_LAT = 19.2977
TOLUCA_LON = -99.6540

def obtener_sismos_ssn():
    """
    Realiza web scraping en el sitio del SSN para obtener sismos en tiempo real.
    Retorna una lista de sismos.
    """
    url = "https://www.ssn.gob.mx/Servicio-Sismologico-Nacional/Sismicidad/Sismicidad-Past-Quakes.aspx"  # URL real del SSN

    try:
        response = requests.get(url)
        response.raise_for_status()
    except requests.exceptions.HTTPError as http_err:
        print(f"Error HTTP al intentar obtener los datos del SSN: {http_err}")
        return []
    except requests.exceptions.ConnectionError as conn_err:
        print(f"Error de conexión al intentar obtener los datos del SSN: {conn_err}")
        return []
    except requests.exceptions.Timeout as timeout_err:
        print(f"Se agotó el tiempo de espera al intentar obtener los datos del SSN: {timeout_err}")
        return []
    except requests.exceptions.RequestException as req_err:
        print(f"Ocurrió un error al intentar obtener los datos del SSN: {req_err}")
        return []

    soup = BeautifulSoup(response.text, 'html.parser')

    # Ajusta el selector según la estructura real de la página
    # En este ejemplo, se asume que la tabla tiene el ID 'ctl00_ContentPlaceHolder1_gdvSismicidad'
    tabla = soup.find('table', {'id': 'ctl00_ContentPlaceHolder1_gdvSismicidad'})
    if not tabla:
        print("No se encontró la tabla de sismos en la página del SSN.")
        return []

    try:
        # Leer la tabla con pandas
        df = pd.read_html(str(tabla))[0]
    except ValueError as ve:
        print(f"Error al leer la tabla con pandas: {ve}")
        return []

    # Ajustar los nombres de las columnas según la estructura real
    # Supongamos que las columnas son: ['Magnitud', 'Fecha y Hora', 'Latitud', 'Longitud', 'Profundidad']
    expected_columns = ['Magnitud', 'Fecha_Hora', 'Latitud_Epicentro', 'Longitud_Epicentro', 'Profundidad']
    if len(df.columns) < 5:
        print(f"Las columnas de la tabla no coinciden con las esperadas. Columnas encontradas: {df.columns.tolist()}")
        return []
    df.columns = expected_columns

    # Limpiar y procesar los datos
    sismos = []
    for _, row in df.iterrows():
        try:
            magnitud = float(row['Magnitud'])
            fecha_hora = datetime.strptime(row['Fecha_Hora'], "%d/%m/%Y %H:%M:%S")
            latitud = float(row['Latitud_Epicentro'])
            longitud = float(row['Longitud_Epicentro'])
            profundidad = float(row['Profundidad'])

            sismos.append({
                'magnitud': magnitud,
                'fecha_hora': fecha_hora,
                'latitud_epicentro': latitud,
                'longitud_epicentro': longitud,
                'profundidad': profundidad,
                'fuente': 'SSN'
            })
        except ValueError as ve:
            print(f"Error al convertir los datos de una fila: {ve}")
            continue
        except Exception as e:
            print(f"Error al procesar una fila del SSN: {e}")
            continue

    return sismos

async def procesar_alerta(sismo: Sismo):
    """
    Procesa y envía una alerta si el sismo cumple con los criterios.
    """
    distancia = calcular_distancia(TOLUCA_LAT, TOLUCA_LON, sismo.latitud_epicentro, sismo.longitud_epicentro)
    intensidad = determinar_intensidad(sismo.magnitud, distancia)

    if intensidad == "Fuerte" or (intensidad == "Moderado" and sismo.magnitud >= 5.5):
        alerta = AlertaSismo(
            sismo=sismo,
            distancia_km=distancia,
            intensidad=intensidad
        )
        await manager.broadcast_alert(alerta)

def actualizar_sismos_ssn():
    """
    Actualiza la base de datos con nuevos sismos de SSN y emite alertas.
    """
    sismos = obtener_sismos_ssn()
    db = SessionLocal()
    try:
        for sismo in sismos:
            magnitud = sismo['magnitud']
            fecha_hora = sismo['fecha_hora']
            latitud_epicentro = sismo['latitud_epicentro']
            longitud_epicentro = sismo['longitud_epicentro']
            profundidad = sismo['profundidad']
            fuente = sismo['fuente']

            # Verificar si el sismo ya existe en la base de datos
            existe = db.query(SismoDB).filter(
                SismoDB.fecha_hora == fecha_hora,
                SismoDB.latitud_epicentro == latitud_epicentro,
                SismoDB.longitud_epicentro == longitud_epicentro
            ).first()

            if not existe:
                nuevo_sismo_db = SismoDB(
                    magnitud=magnitud,
                    fecha_hora=fecha_hora,
                    latitud_epicentro=latitud_epicentro,
                    longitud_epicentro=longitud_epicentro,
                    profundidad=profundidad,
                    fuente=fuente
                )
                db.add(nuevo_sismo_db)
                db.commit()

                # Crear objeto Sismo para la alerta
                sismo_obj = Sismo(
                    magnitud=magnitud,
                    fecha_hora=fecha_hora,
                    latitud_epicentro=latitud_epicentro,
                    longitud_epicentro=longitud_epicentro,
                    profundidad=profundidad,
                    fuente=fuente
                )

                # Ejecutar la alerta de manera asíncrona
                asyncio.create_task(procesar_alerta(sismo_obj))
    except Exception as e:
        db.rollback()
        print(f"Error al actualizar sismos SSN: {e}")
    finally:
        db.close()
