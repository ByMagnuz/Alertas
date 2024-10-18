import requests
from bs4 import BeautifulSoup
import pandas as pd
import streamlit as st
import time
from datetime import datetime

# Función para extraer datos del SSN
def obtener_sismos():
    url = 'http://www.ssn.unam.mx/sismicidad/ultimos/'
    response = requests.get(url)
    soup = BeautifulSoup(response.text, 'html.parser')
    
    # Encontramos la tabla de sismos
    table = soup.find('table')
    rows = table.find_all('tr')
    data = []
    
    # Recorremos las filas, excepto la primera (cabecera)
    for row in rows[1:]:
        cols = row.find_all('td')
        cols = [col.text.strip() for col in cols]
        data.append(cols)
    
    # Creamos un DataFrame de pandas con los datos
    df = pd.DataFrame(data, columns=['Magnitud', 'Fecha y Hora', 'Epicentro', 'Profundidad'])
    
    # Separamos las coordenadas del epicentro
    df['Latitud'] = df['Epicentro'].apply(lambda x: x.split()[0])
    df['Longitud'] = df['Epicentro'].apply(lambda x: x.split()[-1])
    
    # Validamos los datos antes de convertir
    df['Latitud'] = pd.to_numeric(df['Latitud'], errors='coerce')
    df['Longitud'] = pd.to_numeric(df['Longitud'], errors='coerce')
    df['Magnitud'] = pd.to_numeric(df['Magnitud'], errors='coerce')
    
    # Eliminamos filas con valores NaN
    df = df.dropna(subset=['Latitud', 'Longitud', 'Magnitud'])
    
    return df

# Función para calcular la distancia de los sismos a un punto específico
def calcular_distancia(lat1, long1, lat2, long2):
    return ((lat1 - lat2) ** 2 + (long1 - long2) ** 2) ** 0.5

# Función para mostrar alertas si se cumplen los filtros
def mostrar_alertas(df, toluca_lat, toluca_long):
    df['Distancia'] = df.apply(lambda row: calcular_distancia(row['Latitud'], row['Longitud'], toluca_lat, toluca_long), axis=1)
    
    # Alertas en función de la distancia y magnitud
    sismos_toluca = df[(df['Distancia'] < 0.5) & (df['Magnitud'] >= 4.5)]
    if not sismos_toluca.empty:
        st.warning(f"Sismo en Toluca detectado: Magnitud {sismos_toluca['Magnitud'].values[0]}")
    
    sismos_radio_100 = df[(df['Distancia'] < 1) & (df['Magnitud'] > 4.5)]
    if not sismos_radio_100.empty:
        st.warning(f"Sismo de magnitud {sismos_radio_100['Magnitud'].values[0]} en un radio de 100 km")
    
    sismos_radio_400 = df[(df['Distancia'] < 4) & (df['Magnitud'] > 5.5)]
    if not sismos_radio_400.empty:
        st.error(f"Sismo de magnitud {sismos_radio_400['Magnitud'].values[0]} en un radio de 400 km")

# Main de la aplicación en Streamlit
def main():
    st.title("Monitoreo de Sismos en Tiempo Real - Toluca")

    # Coordenadas de Toluca
    toluca_lat, toluca_long = 19.2826, -99.6556

    # Intervalo de actualización en segundos
    intervalo_actualizacion = 5

    # Mensaje de última actualización
    ultima_actualizacion = st.empty()
    st.write(f"Actualizando cada {intervalo_actualizacion} segundos...")

    # DataFrame para almacenar todos los sismos
    df_total = pd.DataFrame(columns=['Magnitud', 'Fecha y Hora', 'Epicentro', 'Profundidad', 'Latitud', 'Longitud'])

    # Mostrar la tabla inicial
    tabla_sismos = st.empty()

    while True:
        # Actualizamos la hora de la última actualización
        ultima_actualizacion.text(f"Última actualización: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        
        # Obtenemos los nuevos datos de los sismos
        df_nuevo = obtener_sismos()
        
        # Concatenamos los nuevos datos a los existentes, eliminando duplicados
        df_total = pd.concat([df_total, df_nuevo]).drop_duplicates(subset=['Fecha y Hora', 'Epicentro'], keep='last').reset_index(drop=True)
        
        # Mostramos el DataFrame actualizado
        tabla_sismos.dataframe(df_total)
        
        # Mostramos alertas si los sismos cumplen los criterios
        mostrar_alertas(df_total, toluca_lat, toluca_long)
        
        # Esperamos antes de la siguiente actualización
        time.sleep(intervalo_actualizacion)

if __name__ == '__main__':
    main()
