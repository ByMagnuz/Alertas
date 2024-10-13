import math

def calcular_distancia(lat1, lon1, lat2, lon2):
    """
    Calcula la distancia entre dos puntos geográficos usando la fórmula de Haversine.
    Retorna la distancia en kilómetros.
    """
    R = 6371.0  # Radio de la Tierra en km
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)

    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = math.sin(delta_phi / 2)**2 + \
        math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2)**2

    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

    distancia = R * c
    return distancia

def determinar_intensidad(magnitud, distancia):
    """
    Determina la intensidad del sismo basada en la magnitud y la distancia.
    Retorna una cadena con la intensidad: "Fuerte", "Moderado" o "Sin Alerta".
    """
    if magnitud >= 6.0 and distancia <= 50:
        return "Fuerte"
    elif magnitud >= 5.0 and distancia <= 100:
        return "Moderado"
    else:
        return "Sin Alerta"
