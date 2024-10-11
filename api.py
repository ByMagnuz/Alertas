from flask import Flask, jsonify
import requests
from datetime import datetime

app = Flask(__name__)

# Coordenadas de México
min_latitude = 14.0
max_latitude = 33.0
min_longitude = -118.0
max_longitude = -86.0

# URL de la API de USGS
USGS_URL = "https://earthquake.usgs.gov/fdsnws/event/1/query"

def get_earthquakes_in_mexico():
    params = {
        'format': 'geojson',
        'minlatitude': min_latitude,
        'maxlatitude': max_latitude,
        'minlongitude': min_longitude,
        'maxlongitude': max_longitude,
        'orderby': 'time',  
        'limit': 10  
    }
    
    response = requests.get(USGS_URL, params=params)
    
    if response.status_code == 200:
        data = response.json()
        earthquakes = data.get('features', [])
        return earthquakes
    else:
        return []


def format_time(timestamp):
    time_in_seconds = timestamp / 1000
    date_time = datetime.utcfromtimestamp(time_in_seconds)
    return date_time.strftime('%Y-%m-%d %H:%M:%S UTC')

# Endpoint para obtener sismos en tiempo real
@app.route('/sismos/mexico', methods=['GET'])
def sismos_mexico():
    try:
        earthquakes = get_earthquakes_in_mexico()
        formatted_earthquakes = []
        
        for quake in earthquakes:
            time_detected = quake['properties']['time']
            
            formatted_time = format_time(time_detected)
            quake_info = {
                'magnitude': quake['properties']['mag'],
                'place': quake['properties']['place'],
                'time': formatted_time,  # Hora legible
                'url': quake['properties']['url'],
                'coordinates': quake['geometry']['coordinates']
            }
            formatted_earthquakes.append(quake_info)
        
        return jsonify({
            'status': 'success',
            'count': len(formatted_earthquakes),
            'earthquakes': formatted_earthquakes
        }), 200
    
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

if __name__ == '__main__':
    app.run(debug=True)
