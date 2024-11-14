from telethon import TelegramClient, events
import requests
import re
from datetime import datetime

api_id = '21764746'
api_hash = '36f40a6200f9c8e1e1daf1d0789c0e85'
canal = ['testings01401','Sismologico_Mx', 'brayanpruebas' ]
#canal = 'brayanpruebas'
server = 'http://localhost:5000/api/sismo-alert'
server2 = 'http://localhost:5000/api/ssnsismos'
client = TelegramClient('session2', api_id, api_hash)

estados_distan = {
    "Estado de México": 0,
    "Ciudad de México": 63,
    "Morelos": 96,
    "Hidalgo": 145,
    "Querétaro": 165,
    "Michoacán": 183,
    "Tlaxcala": 210,
    "Puebla": 233,
    "Guanajuato": 270,
    "San Luis Potosí": 390,
    "Veracruz": 455,
    "Oaxaca": 556
}

mensaje_1 = None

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

def encontrar_estado(epicentro):
    for estado, distancia in estados_distan.items():
        if estado.lower() in epicentro.lower():
            return estado, distancia
    return None, None

def verificador(mensaje_1, mensaje_2):
    if "#sismodetectado" in mensaje_1:
        epicentro_match = re.search(r"epicentro en: (.+?)(?=\.|,|$)", mensaje_1, re.IGNORECASE)
        if epicentro_match:
            epicentro = epicentro_match.group(1).strip()
           # print(f"Epicentro detectado en el mensaje: {epicentro}")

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

                    print(f"Intensidad detectada en Toluca: {intensidad} ({color})")

                    if (distancia >= 500 and color in ["🔴", "🟡"]) or \
                       (300 <= distancia < 500 and color in ["🔴", "🟡"]) or \
                       (100 <= distancia < 300 and color in ["🔴", "🟡"]) or \
                       (distancia < 100 and color in ["🔴", "🟡", "🔵"]):
                        alerta = f"Sismo en progreso con epicentro en {estado}, Posible llegada de intensidad: {intensidad} en Toluca."
                        print(alerta)
                        enviar_alert(alerta)
                    else:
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

        
@client.on(events.NewMessage(chats=canal))
async def handler_sismo_detectado(event):
    global mensaje_1
    mensaje = event.message.message.lower()

    if "#sismodetectado" in mensaje:
        mensaje_1 = mensaje
        #print("Primer mensaje detectado: ", mensaje_1)

@client.on(events.NewMessage(chats=canal))
async def handler_tiempo_llegada(event):
    global mensaje_1
    mensaje = event.message.message.lower()

    if "tiempo estimado de llegada" in mensaje and mensaje_1 is not None:
        #print("Segundo mensaje detectado: ", mensaje)
        verificador(mensaje_1, mensaje)
        mensaje_1 = None 

@client.on(events.NewMessage(chats=canal))
async def handler_sismos(event):
    mensaje = event.message.message
    if "SSN REPORTA: SISMO" in mensaje:
        #print("Mensaje de sismo detectado:", mensaje)
        extraer_datos_sismo(mensaje)


# Cliente
client.start()
print("Esperando nuevos mensajes...")
client.run_until_disconnected()
