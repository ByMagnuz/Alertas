from telethon import TelegramClient, events
import requests
import re

api_id = '21764746'
api_hash = '36f40a6200f9c8e1e1daf1d0789c0e85'
canal = 'testings01401'
server = 'http://localhost:5000/api/sismo-alert'
client = TelegramClient('session', api_id, api_hash)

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

# INicio 
client.start()
print("Esperando nuevos mensajes...")
client.run_until_disconnected()
