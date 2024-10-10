import requests

def obtener_datos():
    url = 'http://www.ssn.unam.mx/sismicidad/ultimos/'
    response = requests.get(url)
    
    if response.status_code != 200:
        print(f"Error: No se pudo obtener datos. Código de estado: {response.status_code}")
        return None
    
    try:
        data = response.json()
    except requests.exceptions.JSONDecodeError:
        print("Error: La respuesta no es un JSON válido.")
        print("Contenido de la respuesta:", response.text)
        return None
    
    return data

def procesar(data):
    if data and 'sismos' in data and data['sismos']:
        sismo = data['sismos']  # Obtener el sismo más reciente
        alerta = {
            'magnitud': sismo.get('magnitud'),
            'fecha': sismo.get('fecha'),
            'ubicacion': sismo.get('ubicacion'),
            'latitud': sismo.get('latitud'),
            'longitud': sismo.get('longitud'),
            'profundidad': sismo.get('profundidad')
        }
        return alerta
    return None

def imprimir(alerta):
    if alerta:
        print(f"Magnitud: {alerta['magnitud']}")
        print(f"Fecha y hora: {alerta['fecha']}")
        print(f"Epicentro: {alerta['ubicacion']}")
        print(f"Localización: Latitud {alerta['latitud']}°, Longitud {alerta['longitud']}°")
        print(f"Profundidad: {alerta['profundidad']} km")
    else:
        print("No hay alertas para mostrar.")

if __name__ == '__main__':
    datos_sismicos = obtener_datos()
    alerta = procesar(datos_sismicos)
    imprimir(alerta)
