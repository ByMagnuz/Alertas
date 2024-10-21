import requests
import pandas as pd

# Endpoint de la API
url = "https://historical.sasslaapis.com/records"

# Realizar la solicitud GET
response = requests.get(url)

# Verificar si la respuesta es exitosa
if response.status_code == 200:
    # Extraer los datos en formato JSON
    data = response.json()
    
    # Crear una lista para almacenar los datos filtrados
    records = []
    
    # Extraer y organizar la información necesaria
    for record in data:
        magnitud = record.get('magnitude')
        fecha_hora = record.get('date')
        latitud = record.get('latitude')
        longitud = record.get('longitude')
        profundidad = record.get('depth')
        
        # Agregar la información a la lista
        records.append([magnitud, fecha_hora, (latitud, longitud), profundidad])
    
    # Crear un DataFrame con los datos
    df = pd.DataFrame(records, columns=['Magnitud', 'Fecha y hora', 'Epicentro (Lat, Long)', 'Profundidad'])
    
    # Imprimir la tabla
    print(df)
else:
    print(f"Error al acceder a la API: {response.status_code}")
