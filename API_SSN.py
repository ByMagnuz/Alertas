import streamlit as st
import requests
import time
import folium
from streamlit_folium import folium_static
from datetime import datetime
from math import radians, cos, sin, asin, sqrt

# Configuración de la página de Streamlit
st.set_page_config(
    page_title="Monitor de Terremotos en México",
    layout="wide",
    initial_sidebar_state="expanded",
)



# Inicialización de variables de estado para mantener los IDs de los terremotos ya procesados y alertados
if 'quake_ids' not in st.session_state:
    st.session_state.quake_ids = set()

if 'alerted_quakes' not in st.session_state:
    st.session_state.alerted_quakes = set()

# Coordenadas de Toluca
TOLUCA_COORDS = {
    "lat": 19.2833,
    "lng": -99.6667
}

# Límites geográficos de México
MEXICO_BOUNDS = {
    "min_lat": 14.53,   # Latitud mínima (sur)
    "max_lat": 32.72,   # Latitud máxima (norte)
    "min_lng": -118.45, # Longitud mínima (oeste)
    "max_lng": -86.81    # Longitud máxima (este)
}

# Función para calcular la distancia entre dos coordenadas usando la fórmula de Haversine
def haversine_distance(lat1, lon1, lat2, lon2):
    """
    Calcula la distancia entre dos puntos en la Tierra (especificados en decimal grados)
    usando la fórmula de Haversine.
    
    Retorna la distancia en kilómetros.
    """
    # Convertir decimal degrees a radians
    lat1, lon1, lat2, lon2 = map(radians, [lat1, lon1, lat2, lon2])

    # Diferencias
    dlat = lat2 - lat1 
    dlon = lon2 - lon1 

    # Fórmula de Haversine
    a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
    c = 2 * asin(sqrt(a)) 

    # Radio de la Tierra en kilómetros
    r = 6371  
    return c * r

# Función para calcular el tiempo transcurrido desde el terremoto
def get_time_elapsed(quake_time_ms):
    """
    Calcula el tiempo transcurrido en minutos desde el terremoto.
    """
    current_time = time.time()
    quake_time_sec = quake_time_ms / 1000
    return round((current_time - quake_time_sec) / 60, 2)

# Función para obtener datos de terremotos con cache
@st.cache_data(ttl=30)  # Actualización cada 30 segundos
def fetch_earthquake_data(url):
    try:
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        st.error(f"Error al obtener datos: {e}")
        return None

# URL de la API de USGS para terremotos de magnitud ≥2.5 en la última hora
url = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_hour.geojson"

# Contenedores para el mapa y la lista de terremotos
map_container = st.empty()
quake_list_container = st.container()

# Función para verificar si un sismo está en México
def is_earthquake_in_mexico(lat, lng):
    return (MEXICO_BOUNDS["min_lat"] <= lat <= MEXICO_BOUNDS["max_lat"] and
            MEXICO_BOUNDS["min_lng"] <= lng <= MEXICO_BOUNDS["max_lng"])

# Función para imprimir detalles en la consola
def print_earthquake_details(mag, place, lat, lng, quake_time_str):
    current_time_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
    print(f"Nuevo terremoto detectado:")
    print(f"- Magnitud: {mag}")
    print(f"- Ubicación: {place}")
    print(f"- Coordenadas: Latitud {lat}, Longitud {lng}")
    print(f"- Fecha y hora del sismo (UTC): {quake_time_str}")
    print(f"- Hora de impresión (UTC): {current_time_str}\n")

# Función para enviar alertas
def send_alert(quake_id, message, mag):
    """
    Envía una alerta si el sismo no ha sido alertado previamente.
    """
    if quake_id not in st.session_state.alerted_quakes:
        st.success(message)
        print(message)
        st.session_state.alerted_quakes.add(quake_id)

# Bucle de actualización continua
while True:
    data = fetch_earthquake_data(url)
    
    if data:
        new_quakes = [
            earthquake for earthquake in data["features"]
            if earthquake["id"] not in st.session_state.quake_ids and
               is_earthquake_in_mexico(earthquake["geometry"]["coordinates"][1],
                                       earthquake["geometry"]["coordinates"][0])
        ]

        # Actualizar lista de terremotos procesados (mantener solo los de la última hora)
        current_time = time.time()
        st.session_state.quake_ids = {
            quake["id"] for quake in data["features"]
            if (current_time - quake["properties"]["time"] / 1000) < 3600
        }
        
        if new_quakes:
            for new_quake in new_quakes:
                quake_id = new_quake["id"]
                mag = new_quake["properties"]["mag"]
                place = new_quake["properties"]["place"]
                coords = new_quake["geometry"]["coordinates"]
                depth = coords[2]
                lat, lng = coords[1], coords[0]
                quake_time = datetime.utcfromtimestamp(new_quake["properties"]["time"] / 1000)
                quake_time_str = quake_time.strftime("%Y-%m-%d %H:%M:%S")
                time_diff = get_time_elapsed(new_quake["properties"]["time"])
                url_detail = new_quake["properties"]["url"]
                
                # Mostrar información del terremoto en Streamlit
                with quake_list_container:
                    st.markdown(f"### Magnitud: {mag}")
                    st.markdown(f"*Ubicación:* {place}")
                    st.markdown(f"*Coordenadas:* Longitud {lng}, Latitud {lat}, Profundidad {depth} km")
                    st.markdown(f"*Hora del Terremoto (UTC):* {quake_time_str}")
                    st.markdown(f"*Tiempo Transcurrido:* {time_diff} minutos")
                    st.markdown(f"[Más información]({url_detail})")
                    st.markdown("---")
                
                # Imprimir los detalles del terremoto en la consola
                print_earthquake_details(mag, place, lat, lng, quake_time_str)
                
                # Crear el mapa centrado en las coordenadas del terremoto
                map_center = [lat, lng]
                earthquake_map = folium.Map(location=map_center, zoom_start=5, width='100%', height='500px')
                
                # Añadir un marcador para el terremoto
                folium.Marker(
                    location=map_center,
                    popup=(f"Magnitud: {mag}<br>"
                           f"Profundidad: {depth} km<br>"
                           f"Hora: {quake_time_str}<br>"
                           f"<a href='{url_detail}' target='_blank'>Más información</a>"),
                    icon=folium.Icon(color='red', icon='info-sign')
                ).add_to(earthquake_map)
                
                # Mostrar el mapa en Streamlit
                with map_container:
                    folium_static(earthquake_map, width=700, height=500)
                
                # Calcular la distancia desde Toluca
                distance_toluca = haversine_distance(TOLUCA_COORDS["lat"], TOLUCA_COORDS["lng"], lat, lng)
                
                # Condición 1: Sismo en Toluca (definir un radio pequeño, por ejemplo, 10 km)
                if distance_toluca <= 10:
                    message = (f"🔔 **Sismos en tu ubicación!**\n"
                               f"**Magnitud:** {mag}\n"
                               f"**Ubicación:** {place}\n"
                               f"**Distancia a Toluca:** {distance_toluca:.2f} km")
                    send_alert(quake_id, message, mag)
                
                # Condición 2: Sismo >4.5 en radio de 100 km
                if mag > 4.5 and distance_toluca <= 100:
                    message = (f"⚠️ **Alerta de Sismo!**\n"
                               f"**Magnitud:** {mag}\n"
                               f"**Ubicación:** {place}\n"
                               f"**Distancia a Toluca:** {distance_toluca:.2f} km")
                    send_alert(quake_id, message, mag)
                
                # Condición 3: Sismo >5.5 en radio de 400 km
                if mag > 5.5 and distance_toluca <= 400:
                    message = (f"🔥 **¡Sismo Mayor Detectado!**\n"
                               f"**Magnitud:** {mag}\n"
                               f"**Ubicación:** {place}\n"
                               f"**Distancia a Toluca:** {distance_toluca:.2f} km")
                    send_alert(quake_id, message, mag)
    
    # Esperar 30 segundos antes de la siguiente actualización
    time.sleep(30)
