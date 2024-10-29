#include <WiFi.h>
#include <HTTPClient.h>

// Configuración Wi-Fi
const char* ssid = "TU_SSID";
const char* password = "TU_PASSWORD";

// URL del servidor Node.js
const char* serverUrl = "http://192.168.1.100:5000/api/esp32/alert"; 

const int evacuacionPin = 12; 
const int incendioPin = 14;   


void sendAlert(const char* alertType) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;

  
    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");

    // Crear el cuerpo de la solicitud en formato JSON
    String jsonPayload = "{\"alertType\":\"" + String(alertType) + "\"}";

    // Realizar la petición POST y obtener la respuesta
    int httpResponseCode = http.POST(jsonPayload);

    if (httpResponseCode > 0) {
      Serial.print("HTTP Response code: ");
      Serial.println(httpResponseCode);
      String response = http.getString();
      Serial.println("Response: " + response);
    } else {
      Serial.print("Error en la petición POST: ");
      Serial.println(httpResponseCode);
    }

    // Finalizar la conexión
    http.end();
  } else {
    Serial.println("Error de conexión Wi-Fi");
  }
}

void setup() {
  // Inicializar el monitor serial
  Serial.begin(115200);

  // Configurar los pines de entrada
  pinMode(evacuacionPin, INPUT);
  pinMode(incendioPin, INPUT);

  // Conectarse a la red Wi-Fi
  WiFi.begin(ssid, password);
  Serial.print("Conectando a Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConectado a Wi-Fi");

  // Enviar una señal inicial de "check-in"
  sendAlert("check-in");
}

void loop() {
  // Leer los pines de entrada y enviar la señal correspondiente
  if (digitalRead(evacuacionPin) == HIGH) {
    sendAlert("Evacuacion");
    delay(1000); // Pequeño retardo para evitar lecturas repetidas rápidas
  } else if (digitalRead(incendioPin) == HIGH) {
    sendAlert("Incendio");
    delay(1000);
  }

  // Enviar una señal de "check-in" cada 5 minutos (300000 ms)
  static unsigned long lastCheckInTime = 0;
  if (millis() - lastCheckInTime > 300000) {
    sendAlert("check-in");
    lastCheckInTime = millis();
  }
}
