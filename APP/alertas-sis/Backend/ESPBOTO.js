#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "WIFI";
const char* password = "pass";

// Dirección del servidor Node.js
const char* serverUrl = "http://IPPPP:5000/api/esp32/alert"; 

const int botonAlertamientoPin = 12; 
const int botonEvacuacionPin = 13;

unsigned long lastCheckInTime = 0; 
const unsigned long checkInInterval = 3 * 60 * 1000; 

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);

  // Configurar los pines de los botones como entradas
  pinMode(botonAlertamientoPin, INPUT);
  pinMode(botonEvacuacionPin, INPUT);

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

  // Enviar señal de check-in cada cierto tiempo
  if (millis() - lastCheckInTime >= checkInInterval) {
    enviarCheckIn();
    lastCheckInTime = millis();
  }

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

void enviarCheckIn() {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;

    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");

    String jsonData = "{\"Nombre\":\"ESP32_A\", \"Tipo\":\"check-in\"}";

    int httpResponseCode = http.POST(jsonData);

    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.println("Check-in respuesta del servidor: " + response);
    } else {
      Serial.println("Error en la petición de check-in");
    }

    http.end();
  } else {
    Serial.println("No conectado al WiFi para enviar check-in");
  }
}
