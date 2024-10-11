from flask import Flask, jsonify
import requests

app = Flask(__name__)

# Coordenadas de México
min_latitude = 14.0
max_latitude = 33.0
min_longitude = -118.0
max_longitude = -86.0

# URL de la API de USGS
USGS_URL = "https://earthquake.usgs.gov/fdsnws/event/1/query"

# Función para obtener los sismos en México
def get_earthquakes_in_mexico():
    params = {
        'format': 'geojson',
        'minlatitude': min_latitude,
        'maxlatitude': max_latitude,
        'minlongitude': min_longitude,
        'maxlongitude': max_longitude,
        'orderby': 'time',  # Ordenar por el más reciente
        'limit': 10  # Número de sismos a retornar
    }
    
    response = requests.get(USGS_URL, params=params)
    
    if response.status_code == 200:
        data = response.json()
        earthquakes = data.get('features', [])
        return earthquakes
    else:
        return []

# Endpoint para obtener sismos en tiempo real
@app.route('/sismos/mexico', methods=['GET'])
def sismos_mexico():
    try:
        earthquakes = get_earthquakes_in_mexico()
        return jsonify({
            'status': 'success',
            'count': len(earthquakes),
            'earthquakes': earthquakes
        }), 200
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

if __name__ == '__main__':
    app.run(debug=True)
