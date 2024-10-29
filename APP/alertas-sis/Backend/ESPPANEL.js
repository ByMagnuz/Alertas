#include <WiFi.h>
#include <HTTPClient.h>

// Configuración Wi-Fi
const char* ssid = "TU_SSID";
const char* password = "TU_PASSWORD";

// URL del servidor Node.js
const char* serverUrl = "http://192.168.1.100:5000/api/esp32/signal"; 

// Función para enviar una señal
void sendSignal(const char* signalType) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    
    // Configurar URL y cabeceras de la petición HTTP
    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");

    // Crear el cuerpo de la solicitud en formato JSON
    String jsonPayload = "{\"signalType\":\"" + String(signalType) + "\"}";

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

  // Conectarse a la red Wi-Fi
  WiFi.begin(ssid, password);
  Serial.print("Conectando a Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConectado a Wi-Fi");

  // Enviar señales de prueba
  delay(2000);
  sendSignal("encendida");
  delay(5000);
  sendSignal("activada");
  delay(5000);
  sendSignal("desactivada");
}

void loop() {
  // Aquí puedes definir cualquier lógica adicional según tu aplicación
}
