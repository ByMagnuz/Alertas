#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "CM-INVITADOS";
const char* password = "";
const char* serverUrl = "http://serverjs/alerts";
const char* module_name = "Module_A"; 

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

  delay(5000); 
}

bool eventTriggeredA() {
  //  evento A
  return digitalRead(32) == HIGH; 
}

bool eventTriggeredB() {
  // evento B
  return digitalRead(33) == HIGH; 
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
