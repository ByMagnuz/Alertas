#include <WiFi.h>
#include <HTTPClient.h>
#include <WebServer.h>

const char* ssid = "your_SSID";
const char* password = "your_PASSWORD";
WebServer server(80);

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Connecting to WiFi...");
  }
  Serial.println("Connected to WiFi");

  server.on("/command", HTTP_POST, []() {
    String command = server.arg("command");
    String target = server.arg("target");
    // Procesar el comando recibido
    if (command == "activate") {
      // Realizar la acción deseada
      Serial.println("Activating target: " + target);
    }
    server.send(200, "text/plain", "Command received");
  });

  server.begin();
}

void loop() {
  server.handleClient();
}
