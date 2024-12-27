import pymssql
from telethon import TelegramClient, events
import requests
import re
from datetime import datetime

api_id = '21764746'
api_hash = '36f40a6200f9c8e1e1daf1d0789c0e85'
canal = ['testings01401', 'Sismologico_Mx', 'brayanpruebas', 'canaldeprueb2']
server = 'http://localhost:5000/api/sismo-alert'
server2 = 'http://localhost:5000/api/ssnsismos'
client = TelegramClient('session2', api_id, api_hash)

def connect_db():
    try:
        conn = pymssql.connect(
            server='192.168.10.58',
            user='usr_alarm_testings',
            password='MaximaSensacion@',
            database='Sistema_Alarma'
        )
        print("Conectado Perfectamente a la Base de Datos")
        return conn
    except Exception as e:
        print(f"Error al conectarse a la Base de Datos: {e}")
        return None

def obtener_parametros():
    conn = connect_db()
    if conn is None:
        return []

    try:
        cursor = conn.cursor(as_dict=True)
        cursor.execute("SELECT ID, Intensidad1, Intensidad2, Intensidad3, Radio FROM Parametros ORDER BY Radio DESC")
        parametros = []
        for row in cursor:
            radio = int(row['Radio'])
            intensidades = []

            for intensidad in [row['Intensidad1'], row['Intensidad2'], row['Intensidad3']]:
                if intensidad == "Rojo":
                    intensidades.append("🔴")
                elif intensidad == "Amarillo":
                    intensidades.append("🟡")
                elif intensidad == "Azul":
                    intensidades.append("🔵")

            parametros.append({"radio": radio, "intensidades": intensidades})
        conn.close()
        parametros = sorted(parametros, key=lambda x: x['radio'], reverse=True)
        return parametros
    except Exception as e:
        print(f"Error al obtener los parámetros: {e}")
        return []
    
mensaje_1 = None

def verificador(mensaje_1, mensaje_2):
    parametros = obtener_parametros()
    if not parametros:
        print("No se encontraron parámetros en la base de datos.")
        return
    print("Parámetros utilizados para el filtro:")
    for i, parametro in enumerate(parametros):
        print(f"Posición {i + 1}: Radio={parametro['radio']}, Intensidades={parametro['intensidades']}")

    if "#sismodetectado" in mensaje_1:
        epicentro_match = re.search(r"epicentro en: (.+?)(?=\.|,|$)", mensaje_1, re.IGNORECASE)
        if epicentro_match:
            epicentro = epicentro_match.group(1).strip()

            estado, distancia = encontrar_estado(mensaje_1)
            if estado:
                print(f"Epicentro identificado: {estado}, a una distancia de {distancia} km de Toluca.")

                tol_intensidad = re.search(r"tol: (🔴|🟡|🔵)", mensaje_2)
                if tol_intensidad:
                    color = tol_intensidad.group(1)
                    intensidad = ""
                    if color == "🔴":
                        intensidad = "Fuerte"
                    elif color == "🟡":
                        intensidad = "Moderado"
                    elif color == "🔵":
                        intensidad = "Ligero"

                    for i, parametro in enumerate(parametros):
                        radio = parametro["radio"]
                        intensidades = parametro["intensidades"]

                        if (i == 0 and distancia >= radio and color in intensidades) or \
                           (i > 0 and parametros[i - 1]["radio"] > distancia >= radio and color in intensidades):
                            #alerta = f"Sismo en progreso con epicentro en {epicentro}, Posible llegada de intensidad: {intensidad} ({color}) en Toluca."
                            alerta= f"{epicentro}, {estado}, {intensidad}"
                            print(f"Sismo en progreso con epicentro en {epicentro}, Posible llegada de intensidad: {intensidad} ({color}) en Toluca.")
                            enviar_alert(alerta)
                            return

                    print("No se cumplen las condiciones de alerta.")
                else:
                    print("No se detectó intensidad en el segundo mensaje.")
            else:
                print("El epicentro no está en el directorio de distancias.")
        else:
            print("No se encontró el epicentro en el mensaje.")

def extraer_datos_sismo(mensaje):
    magnitud_match = re.search(r"Magnitud:\s*([\d.]+)", mensaje, re.IGNORECASE)
    epicentro_match = re.search(r"Región epicentral:\s*\d+\s*km al [a-z\s]+ de\s+([^\n]+)", mensaje, re.IGNORECASE)
    fecha_hora_match = re.search(r"Fecha y hora:\s*([\d\-]+,\s*[\d:]+)", mensaje, re.IGNORECASE)
    lat_long_match = re.search(r"Latitud y longitud:\s*([\d\.\-]+)[º°]?,\s*([\d\.\-]+)[º°]?", mensaje, re.IGNORECASE)
    profundidad_match = re.search(r"Profundidad:\s*([\d.]+)\s*km", mensaje, re.IGNORECASE)

    if magnitud_match and epicentro_match and fecha_hora_match and lat_long_match and profundidad_match:
        fecha_hora = fecha_hora_match.group(1)
        fecha_hora = datetime.strptime(fecha_hora, "%Y-%m-%d, %H:%M:%S").strftime("%Y-%m-%dT%H:%M:%S")
        
        datos_sismo = {
            "magnitud": float(magnitud_match.group(1)),
            "epicentro": epicentro_match.group(1).strip(),
            "fecha_hora": fecha_hora,
            "latitud": lat_long_match.group(1),
            "longitud": lat_long_match.group(2),
            "profundidad": float(profundidad_match.group(1))
        }
        print(datos_sismo)
        enviar_sismo(datos_sismo)
    else:
        print("No se pudieron extraer todos los datos del mensaje.")

def encontrar_estado(epicentro):
    estados_distan = {
        "Estado de México": 0,
        "Ciudad de México": 66,
        "Morelos": 89,
        "Tlaxcala": 148,
        "Hidalgo": 167,
        "Querétaro": 165,
        "Tlaxcala": 210,
        "Michoacán": 218,
        "Puebla": 192,
        "Guanajuato": 256,
        "San Luis Potosí": 348,
        "Aguascalientes": 399,
        "Colima": 428,
        "Veracruz": 455,
        "Jalisco": 457,
        "Oaxaca": 556,
        "Zacatecas": 569
    }
    for estado, distancia in estados_distan.items():
        if estado.lower() in epicentro.lower():
            return estado, distancia
    return None, None

def enviar_alert(alerta):
    datos = {"mensaje": alerta}
    response = requests.post(server, json=datos)
    if response.status_code == 200:
        print("Alerta Enviada")
    else:
        print("Error al enviar alerta")

def enviar_sismo(datos_sismo):
    response = requests.post(server2, json=datos_sismo)
    if response.status_code == 200:
        print("Sismo enviado")
    else:
        print("Error al enviar sismo")

@client.on(events.NewMessage(chats=canal))
async def handler_sismo_detectado(event):
    global mensaje_1
    mensaje = event.message.message.lower()
    if "#sismodetectado" in mensaje:
        mensaje_1 = mensaje

@client.on(events.NewMessage(chats=canal))
async def handler_tiempo_llegada(event):
    global mensaje_1
    mensaje = event.message.message.lower()
    if "tiempo estimado de llegada" in mensaje and mensaje_1 is not None:
        verificador(mensaje_1, mensaje)
        mensaje_1 = None

@client.on(events.NewMessage(chats=canal))
async def handler_sismos(event):
    mensaje = event.message.message
    if "SSN REPORTA: SISMO" in mensaje:
        extraer_datos_sismo(mensaje)

client.start()
print("Esperando nuevos mensajes...")
client.run_until_disconnected()
