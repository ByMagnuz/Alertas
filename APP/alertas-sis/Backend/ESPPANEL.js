#include <WiFi.h>
#include <ESPAsyncWebServer.h>
#include <HTTPClient.h>

const char* ssid = "GMODERNA1";
const char* password = "f384r208a1";

// Dirección del servidor Node.js
const char* serverUrl = "http://192.168.3.2:5000/api/esp32/senal";
const char* checkInUrl = "http://192.168.3.2:5000/api/esp32/alert";

// Pines de entrada
const int controlConectadoPin = 18;  
const int encendidoTorretaPin = 19;
const int sirenaPin = 21;

// Pin de salida
const int actSirenaPin = 23; 

String activeAlert = ""; 
unsigned long lastAlertTime = 0;
unsigned long lastCheckInTime = 0;
const unsigned long alertInterval = 30000; 
const unsigned long checkInInterval = 60000; 

AsyncWebServer server(80); 

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);

  pinMode(controlConectadoPin, INPUT_PULLUP);
  pinMode(encendidoTorretaPin, INPUT_PULLUP);
  pinMode(sirenaPin, INPUT_PULLUP);
  pinMode(actSirenaPin, OUTPUT);

  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Conectando al WiFi...");
  }
  Serial.println("Conectado al WiFi");
  Serial.println(WiFi.localIP());

  // Configuración del servidor para recibir señales
  server.on("/activate-sir", HTTP_POST, [](AsyncWebServerRequest *request) {
    digitalWrite(actSirenaPin, HIGH);
    Serial.println("Señal de salida 'ActSirena' activada");

    delay(3000);
    digitalWrite(actSirenaPin, LOW);
    request->send(200, "text/plain", "Sirena activada");
  });

  server.begin();
}

void loop() {
  // Monitorear los botones de entrada y cambiar la alerta activa
  if (digitalRead(controlConectadoPin) == LOW && activeAlert != "ControlConectado") {
    activeAlert = "ControlConectado";
    lastAlertTime = 0;
    Serial.println("Alerta activada: ControlConectado");
  } else if (digitalRead(encendidoTorretaPin) == LOW && activeAlert != "EncendidoTorreta") {
    activeAlert = "EncendidoTorreta";
    lastAlertTime = 0;
    Serial.println("Alerta activada: EncendidoTorreta");
  } else if (digitalRead(sirenaPin) == LOW && activeAlert != "Sirena") {
    activeAlert = "Sirena";
    lastAlertTime = 0;
    Serial.println("Alerta activada: Sirena");
  }

  // Enviar la alerta activa cada 30 segundos
  if (!activeAlert.isEmpty() && (millis() - lastAlertTime >= alertInterval)) {
    enviarAlerta(activeAlert);
    lastAlertTime = millis(); 
  }

  // Enviar señal de check-in cada 60 segundos
  if (millis() - lastCheckInTime >= checkInInterval) {
    enviarCheckIn();
    lastCheckInTime = millis(); 
  }

  delay(100); 
}

void enviarAlerta(String tipoAlerta) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;

    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");

    String jsonData = "{\"alertType\":\"" + tipoAlerta + "\", \"nombre\":\"ESP32_Inicial\", \"tipo\":\"" + tipoAlerta + "\"}";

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

    http.begin(checkInUrl);
    http.addHeader("Content-Type", "application/json");

    String jsonData = "{\"alertType\":\"check-in\", \"nombre\":\"ESP32_Inicial\", \"tipo\":\"check-in\"}";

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
