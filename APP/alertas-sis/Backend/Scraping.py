import requests
from bs4 import BeautifulSoup
import time

url = 'http://www.sismologico.unam.mx/sismicidad/ultimos/'

def obtener_sismos():
    response = requests.get(url)
    soup = BeautifulSoup(response.content, 'html.parser')

    tabla_sismos = soup.find('table', {'id': 'sismos'})  
    sismos = []

    for fila in tabla_sismos.find_all('tr')[1:]:  
        celdas = fila.find_all('td')
        if celdas:
            sismo = {
                'fecha': celdas[0].text.strip(),
                'hora': celdas[1].text.strip(),
                'magnitud': celdas[2].text.strip(),
                'epicentro': celdas[3].text.strip(),
                'profundidad': celdas[4].text.strip()
            }
            sismos.append(sismo)

    return sismos

# Función para imprimir los sismos en consola
def imprimir_nuevos_sismos(sismos_nuevos):
    for sismo in sismos_nuevos:
        print(f"Fecha: {sismo['fecha']}, Hora: {sismo['hora']}, Magnitud: {sismo['magnitud']}, Epicentro: {sismo['epicentro']}, Profundidad: {sismo['profundidad']}")

# Mantiene un seguimiento de los sismos ya vistos
sismos_vistos = set()

while True:
    sismos = obtener_sismos()
    
    # Verifica nuevos sismos
    for sismo in sismos:
        clave_sismo = (sismo['fecha'], sismo['hora']) 
        if clave_sismo not in sismos_vistos:
            imprimir_nuevos_sismos([sismo])
            sismos_vistos.add(clave_sismo)

    time.sleep(5)  
