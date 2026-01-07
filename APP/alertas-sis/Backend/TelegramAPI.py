import pymssql
from telethon import TelegramClient, events
import requests
import re
from datetime import datetime

api_id = ''
api_hash = ''
canal = []
server = ''
server2 = ''
client = TelegramClient('', api_id, api_hash)

#logica para la API de Telegram