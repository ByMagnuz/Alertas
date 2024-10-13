import requests
from bs4 import BeautifulSoup


print(f"holaaaaaaaa")


def obtener_sismos_web_scraping(url):
    response = requests.get(url)
    if response.status_code != 200:
        raise Exception(f"Error al acceder a {url}")
    
    
    soup = BeautifulSoup(response.text, 'html.parser')
    print(f"holaaaaaaaa")
    