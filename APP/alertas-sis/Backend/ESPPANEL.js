#include <WiFi.h>
#include <HTTPClient.h>
#include <ESPAsyncWebServer.h>

const char* ssid = "INFINITUM788C";
const char* password = "g3nMAPQyYF";



const char* serverUrl = "http://192.168.1.73:5000/api/esp32/alert"; 
// Pines de entrada
const int controlConectadoPin = 18;  
const int encendidoTorretaPin = 19;
const int sirenaPin = 21;

// Pin de salida
const int actSirenaPin = 23; 

AsyncWebServer server(80); 

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);

  pinMode(controlConectadoPin, INPUT);
  pinMode(encendidoTorretaPin, INPUT);
  pinMode(sirenaPin, INPUT);
  pinMode(actSirenaPin, OUTPUT);

  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Conectando al WiFi...");
  }
  Serial.println("Conectado al WiFi");


  server.on("/activate-sir", HTTP_POST, [](AsyncWebServerRequest *request){
    // ActSirena
    digitalWrite(actSirenaPin, HIGH);
    Serial.println("Señal de salida 'ActSirena' activada");
    request->send(200, "text/plain", "ActSirena activada");
  });

  server.begin();
}

void loop() {
  
  if (digitalRead(controlConectadoPin) == LOW) {
    enviarAlerta("ControlConectado");
  } else if (digitalRead(encendidoTorretaPin) == LOW) {
    enviarAlerta("EncendidoTorreta");
  } else if (digitalRead(sirenaPin) == LOW) {
    enviarAlerta("Sirena");
  }

  delay(500); 
}

void enviarAlerta(String tipoAlerta) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;

    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");

    
    String jsonData = "{\"Nombre\":\"ESP32_Inicial\", \"Tipo\":\"" + tipoAlerta + "\"}";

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
