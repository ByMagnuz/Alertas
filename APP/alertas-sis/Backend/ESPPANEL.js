#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "GMODERNA1";
const char* password = "f384r208a1";

// Dirección del servidor Node.js
const char* serverUrl = "http://192.168.71.245:5000/api/esp32/senal"; 

// Pines de entrada
const int controlConectadoPin = 18;  
const int encendidoTorretaPin = 19;
const int sirenaPin = 21;

// Pin de salida
const int actSirenaPin = 23; 

// Variables para el control de alertas
String activeAlert = ""; // Almacena la alerta activa
unsigned long lastAlertTime = 0;
const unsigned long alertInterval = 30000; // Intervalo de 30 segundos para enviar la alerta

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
}

void loop() {
  // Verificar si se ha presionado algún botón para activar una nueva alerta
  if (digitalRead(controlConectadoPin) == LOW && activeAlert != "ControlConectado") {
    activeAlert = "ControlConectado";
    lastAlertTime = 0;  // Reinicia el tiempo para enviar inmediatamente
    Serial.println("Alerta activada: ControlConectado");
  } 
  else if (digitalRead(encendidoTorretaPin) == LOW && activeAlert != "EncendidoTorreta") {
    activeAlert = "EncendidoTorreta";
    lastAlertTime = 0;
    Serial.println("Alerta activada: EncendidoTorreta");
  } 
  else if (digitalRead(sirenaPin) == LOW && activeAlert != "Sirena") {
    activeAlert = "Sirena";
    lastAlertTime = 0;
    Serial.println("Alerta activada: Sirena");
  }

  // Enviar la alerta activa cada 30 segundos
  if (!activeAlert.isEmpty() && (millis() - lastAlertTime >= alertInterval)) {
    enviarAlerta(activeAlert);
    lastAlertTime = millis(); // Actualizar el tiempo del último envío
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
