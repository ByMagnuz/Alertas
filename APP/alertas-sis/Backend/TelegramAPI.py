from telethon import TelegramClient, events
import requests

# Credenciales de la API de Telegram
api_id = '21764746'
api_hash = '36f40a6200f9c8e1e1daf1d0789c0e85'
canal = 'SASSLA'  
url_node_server = 'http://ip:5000/endpoint'  


client = TelegramClient('Sismos', api_id, api_hash)

def enviar_alerta(mensaje):
    data = {"mensaje": mensaje}
    response = requests.post(url_node_server, json=data)
    if response.status_code == 200:
        print("Alerta enviada exitosamente.")
    else:
        print("Error al enviar alerta.")

# Evento para capturar nuevos mensajes en el canal
@client.on(events.NewMessage(chats=canal))
async def handler(event):
    mensaje = event.message.message
    # Define aquí los filtros que necesitas aplicar
    if 'palabra_clave' in mensaje:  #'palabra_clave' 
        print(f"Mensaje filtrado: {mensaje}")
        enviar_alerta(mensaje)  # Enviar alerta al servidor 

client.start()
print("Esperando nuevos mensajes...")
client.run_until_disconnected()
