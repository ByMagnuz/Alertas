#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "your_SSID";
const char* password = "your_PASSWORD";
const char* serverUrl = "http://your_nodejs_server/alerts";
const int module_id = 1; // Identificador único para cada ESP32

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Connecting to WiFi...");
  }
  Serial.println("Connected to WiFi");
}

void loop() {
  if (eventTriggeredA()) {
    sendAlert("A");
  }

  if (eventTriggeredB()) {
    sendAlert("B");
  }

  delay(5000); // Ajusta el tiempo según sea necesario
}

bool eventTriggeredA() {
  // Lógica para detectar el evento A
  return digitalRead(32) == HIGH; // Ejemplo: leer un pin digital
}

bool eventTriggeredB() {
  // Lógica para detectar el evento B
  return digitalRead(33) == HIGH; // Ejemplo: leer otro pin digital
}

void sendAlert(String alertType) {
  HTTPClient http;
  http.begin(serverUrl);

  String jsonData = "{\"module_id\": " + String(module_id) + ", \"alert_type\": \"" + alertType + "\", \"timestamp\": \"2024-10-24T12:00:00Z\"}";

  http.addHeader("Content-Type", "application/json");
  int httpResponseCode = http.POST(jsonData);

  if (httpResponseCode > 0) {
    String response = http.getString();
    Serial.println(response);
  } else {
    Serial.println("Error in sending alert");
  }

  http.end();
}
