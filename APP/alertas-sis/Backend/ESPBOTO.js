#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "WIFI";
const char* password = "pass";

// Dirección del servidor Node.js
const char* serverUrl = "http://IPPPP:5000/api/esp32/alert"; 

// Pines de los botones
const int botonAlertamientoPin = 12;  // Cambia estos pines según tu configuración
const int botonEvacuacionPin = 13;

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);

  // Configurar los pines de los botones como entradas
  pinMode(5, INPUT);
  pinMode(6, INPUT);

  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Conectando al WiFi...");
  }
  Serial.println("Conectado al WiFi");
}

void loop() {
  // Verificar si hay alguna señal de los botones
  if (digitalRead(botonAlertamientoPin) == HIGH) {
    enviarAlerta("Alertamiento");
  } else if (digitalRead(botonEvacuacionPin) == HIGH) {
    enviarAlerta("Evacuacion");
  }

  // Esperar un tiempo antes de revisar otra vez
  delay(500);  
}

void enviarAlerta(String tipoAlerta) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;

    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");

 
    String hora = "12:30";  
    String fecha = "2024-10-29"; 

    String jsonData = "{\"Nombre\":\"ESP32_A\", \"Tipo\":\"" + tipoAlerta + "\", \"Hora\":\"" + hora + "\", \"Fecha\":\"" + fecha + "\"}";

    int httpResponseCode = http.POST(jsonData);

    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.println("Respuesta del servidor: " + response);
    } else {
      Serial.println("Error en la petición POST");
    }

    // Finalizar la conexión
    http.end();
  } else {
    Serial.println("No conectado al WiFi");
  }
}
