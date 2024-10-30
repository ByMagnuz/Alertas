#include <WiFi.h>
#include <HTTPClient.h>
#include <ESPAsyncWebServer.h>

const char* ssid = "WIFI";
const char* password = "pass";

// Dirección del servidor Node.js
const char* serverUrl = "http://IP_DE_TU_SERVIDOR:5000/api/esp32/alert"; 

// Pines de entrada
const int controlConectadoPin = 14;  
const int encendidoTorretaPin = 27;
const int sirenaPin = 26;

// Pin de salida
const int actSirenaPin = 25; 

AsyncWebServer server(80); 

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);

  // Configurar los pines de entrada y salida
  pinMode(controlConectadoPin, INPUT);
  pinMode(encendidoTorretaPin, INPUT);
  pinMode(sirenaPin, INPUT);
  pinMode(actSirenaPin, OUTPUT);

  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Conectando al WiFi...");
  }
  Serial.println("Conectado al WiFi");

  // Configurar servidor para recibir peticiones de activación de sirena
  server.on("/activate-sir", HTTP_POST, [](AsyncWebServerRequest *request){
    // Activar la señal de salida "ActSirena"
    digitalWrite(actSirenaPin, HIGH);
    Serial.println("Señal de salida 'ActSirena' activada");
    request->send(200, "text/plain", "ActSirena activada");
  });

  server.on("/deactivate-led", HTTP_POST, [](AsyncWebServerRequest *request){
    // Desactivar la señal de salida "ActSirena"
    digitalWrite(actSirenaPin, LOW);
    Serial.println("Señal de salida 'ActSirena' desactivada");
    request->send(200, "text/plain", "ActSirena desactivada");
  });

  server.begin();
}

void loop() {
  // Leer y enviar señales de los pines de entrada
  if (digitalRead(controlConectadoPin) == HIGH) {
    enviarAlerta("ControlConectado");
  } else if (digitalRead(encendidoTorretaPin) == HIGH) {
    enviarAlerta("EncendidoTorreta");
  } else if (digitalRead(sirenaPin) == HIGH) {
    enviarAlerta("Sirena");
  }

  delay(500); // Esperar un poco antes de volver a leer
}

void enviarAlerta(String tipoAlerta) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;

    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");

    // Obtener la hora y fecha actual del sistema
    String hora = "12:30";  
    String fecha = "2024-10-29"; 

    // Crear el JSON con los datos del ESP32 y el tipo de alerta
    String jsonData = "{\"Nombre\":\"ESP32_Inicial\", \"Tipo\":\"" + tipoAlerta + "\", \"Hora\":\"" + hora + "\", \"Fecha\":\"" + fecha + "\"}";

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
