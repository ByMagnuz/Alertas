#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "GMODERNA1";
const char* password = "f384r208a1";

// Dirección del servidor Node.js
const char* serverUrl = "http://192.168.3.2:5000/api/esp32/alert"; 

const int botonAlertamientoPin = 12; 
const int botonEvacuacionPin = 13;

unsigned long lastCheckInTime = 0; 
const unsigned long checkInInterval = 3 * 60 * 1000; 

void setup() {
  Serial.begin(115200);
  conectarWiFi();

  pinMode(botonAlertamientoPin, INPUT_PULLUP);
  pinMode(botonEvacuacionPin, INPUT_PULLUP);
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi desconectado. Intentando reconectar...");
    conectarWiFi();
  }


  if (digitalRead(botonAlertamientoPin) == LOW) {
    enviarAlerta("Alertamiento");
  } else if (digitalRead(botonEvacuacionPin) == LOW) {
    enviarAlerta("Evacuacion");
  }

  if (millis() - lastCheckInTime >= checkInInterval) {
    enviarCheckIn();
    lastCheckInTime = millis();
  }

  delay(500);  
}

void conectarWiFi() {
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Conectando al WiFi...");
  }
  Serial.println("Conectado al WiFi: " + WiFi.localIP().toString());
}

void enviarAlerta(String tipoAlerta) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;

    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");

    String jsonData = "{\"alertType\":\"" + tipoAlerta + "\", \"nombre\":\"Sistemas\", \"tipo\":\"" + tipoAlerta + "\"}";
    int httpResponseCode = http.POST(jsonData);

    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.println("Respuesta del servidor: " + response);
    } else {
      Serial.println("Error en la petición POST");
    }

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

    String jsonData = "{\"alertType\":\"check-in\", \"nombre\":\"Sistemas\", \"tipo\":\"check-in\"}";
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
