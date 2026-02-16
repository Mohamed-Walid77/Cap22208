export const generateArduinoCode = () => {
  return `/*
 * Project: AI-Driven Bio-Regulated Greenhouse for Leafy Greens
 * Team ID: 22208
 * Members: 
 *  - Mohamed Walid
 *  - Karim Mohamed Nady
 *  - Karim Mouris
 *  - Mohamed Hamdy
 * 
 * Platform: Arduino Uno
 * Description: 
 * Implements a Plant Stress Inference Engine to control shading and irrigation.
 * Uses Sensor Fusion (VPD, Light, Moisture) to calculate a cumulative Stress Score.
 * Sends JSON telemetry via Serial for Python Bridge integration.
 * 
 * Pin Mapping:
 * - IN1 (L298N): Pin 9 (PWM)
 * - IN2 (L298N): Pin 10
 * - Relay (Pump): Pin 8
 * - DHT22: Pin 2
 * - LDR: A0
 * - Soil Sensor: A1
 */

#include <DHT.h>

// --- Configuration ---
#define PIN_DHT 2
#define PIN_RELAY 8
#define PIN_IN1 9
#define PIN_IN2 10
#define PIN_LDR A0
#define PIN_SOIL A1

#define DHTTYPE DHT22

// --- Objects ---
DHT dht(PIN_DHT, DHTTYPE);

// --- State Variables ---
float currentTemp = 0.0;
float prevTemp = 0.0;
float humidity = 0.0;
int lightLevel = 0;     // 0-100%
int rawSoil = 0;        // 0-1023
int soilMoisture = 0;   // 0-100%
int soilFaultCount = 0; // Tracker for consecutive errors
float vpd = 0.0;
float stressScore = 0.0;

// Actuator States (Global for Reporting)
int shadingPwm = 0;     // 0-255
bool pumpActive = false;

// --- Constants ---
const float TEMP_OPTIMAL = 20.0;
const float VPD_MIN = 0.8;
const float VPD_MAX = 1.2;
const long INTERVAL = 2000; // 2 seconds per loop

void setup() {
  Serial.begin(9600);
  
  pinMode(PIN_RELAY, OUTPUT);
  pinMode(PIN_IN1, OUTPUT);
  pinMode(PIN_IN2, OUTPUT);
  
  // Initialize actuators to OFF
  digitalWrite(PIN_RELAY, HIGH); // Assuming Active LOW Relay
  stopMotor();

  dht.begin();
  
  Serial.println("System Initialized: AI-Driven Greenhouse");
  Serial.println("Sensors: DHT22, LDR, Soil | Actuators: Motor, Relay");
}

void loop() {
  readSensors();
  
  if (checkSensorHealth()) {
    performCalculations();
    runInferenceEngine();
    // reportTelemetry(); // Human-readable
    sendDataToBridge(); // JSON for Web Server
  } else {
    Serial.println("{\"error\": \"SENSOR_FAULT\", \"code\": 500}");
    stopMotor();
    digitalWrite(PIN_RELAY, HIGH); // Turn off pump
  }
  
  delay(INTERVAL);
}

void readSensors() {
  prevTemp = currentTemp;
  currentTemp = dht.readTemperature();
  humidity = dht.readHumidity();
  
  // Light Sensor
  int rawLight = analogRead(PIN_LDR);
  lightLevel = map(rawLight, 0, 1023, 0, 100);
  
  // Soil Sensor
  rawSoil = analogRead(PIN_SOIL);
  // Inverse map for resistive soil sensor (High val = Dry, Low val = Wet)
  // Adjust 1023 and 0 based on calibration in air vs water
  soilMoisture = map(rawSoil, 1023, 0, 0, 100); 
  soilMoisture = constrain(soilMoisture, 0, 100);
}

bool checkSensorHealth() {
  // 1. DHT22 Checks
  if (isnan(currentTemp) || isnan(humidity)) {
    // Serial.println("SENSOR FAULT: DHT22 NaN Error");
    return false;
  }
  if (currentTemp < -10 || currentTemp > 60) {
    // Serial.println("SENSOR FAULT: DHT22 Temp Outlier");
    return false;
  }

  // 2. Soil Sensor Integrity Check
  // Detect open circuit (0) or short/rail (1023) consistently
  if (rawSoil < 10 || rawSoil > 1010) {
    soilFaultCount++;
  } else {
    soilFaultCount = 0; // Reset if reading is valid
  }

  // Threshold: > 3 consecutive bad readings (approx 6 seconds)
  if (soilFaultCount > 3) {
    // Serial.println("SENSOR FAULT: Soil Sensor Outlier");
    return false;
  }

  return true;
}

void performCalculations() {
  // Calculate VPD (Vapor Pressure Deficit)
  // SVP = 0.6108 * exp((17.27 * T) / (T + 237.3))
  float svp = 0.6108 * exp((17.27 * currentTemp) / (currentTemp + 237.3));
  float avp = svp * (humidity / 100.0);
  vpd = svp - avp;
  
  // Calculate Stress Score (Simplified Fusion)
  // 1. Temp Deviation Stress
  float tempStress = abs(currentTemp - TEMP_OPTIMAL) * 5.0; // 5 points per degree off
  
  // 2. VPD Deviation Stress
  float vpdStress = 0;
  if (vpd < VPD_MIN) vpdStress = (VPD_MIN - vpd) * 100;
  else if (vpd > VPD_MAX) vpdStress = (vpd - VPD_MAX) * 100;
  
  // 3. Composite Score (0-100)
  stressScore = constrain(tempStress + vpdStress, 0, 100);
}

void runInferenceEngine() {
  // --- Predictive Shading Logic ---
  // Use Rate of Change (Derivative)
  float rateOfChange = currentTemp - prevTemp;
  shadingPwm = 0; // Reset global

  // Base Logic: High Light or High Temp -> Deploy Shade
  if (lightLevel > 80 || currentTemp > 24) {
    shadingPwm = 150;
  }
  
  // Derivative Boost: If getting hot fast, close shade faster (higher PWM)
  if (rateOfChange > 0.5) {
    shadingPwm = 255;
  }
  
  controlMotor(shadingPwm);

  // --- Intelligent Irrigation ---
  // Water if soil is dry AND air isn't too humid (low VPD reduces transpiration)
  pumpActive = false;
  
  if (soilMoisture < 30) {
    pumpActive = true; // Critical dry
  } else if (soilMoisture < 60 && vpd > 0.8) {
    pumpActive = true; // Moderate dry but high transpiration demand
  }
  
  // Relay Logic (Active LOW usually)
  digitalWrite(PIN_RELAY, pumpActive ? LOW : HIGH);
}

void controlMotor(int speed) {
  if (speed > 0) {
    // Forward / Deploy Shade
    digitalWrite(PIN_IN1, HIGH);
    digitalWrite(PIN_IN2, LOW);
    analogWrite(PIN_IN1, speed); 
  } else {
    stopMotor();
  }
}

void stopMotor() {
  digitalWrite(PIN_IN1, LOW);
  digitalWrite(PIN_IN2, LOW);
}

void reportTelemetry() {
  Serial.print("T:"); Serial.print(currentTemp);
  Serial.print(" | H:"); Serial.print(humidity);
  Serial.print(" | VPD:"); Serial.print(vpd);
  Serial.print(" | Soil:"); Serial.print(soilMoisture);
  Serial.print(" | Stress:"); Serial.println(stressScore);
}

void sendDataToBridge() {
  // Construct JSON String for Python Bridge
  // Format: {"s":{...}, "m":{...}, "a":{...}}
  // Using short keys to save bandwidth/buffer
  
  Serial.print("{\"s\":{");
  Serial.print("\"t\":"); Serial.print(currentTemp, 1); Serial.print(",");
  Serial.print("\"h\":"); Serial.print(humidity, 1); Serial.print(",");
  Serial.print("\"l\":"); Serial.print(lightLevel); Serial.print(",");
  Serial.print("\"sm\":"); Serial.print(soilMoisture);
  Serial.print("},\"m\":{");
  Serial.print("\"vpd\":"); Serial.print(vpd, 2); Serial.print(",");
  Serial.print("\"str\":"); Serial.print(stressScore, 1);
  Serial.print("},\"a\":{");
  Serial.print("\"pump\":"); Serial.print(pumpActive ? 1 : 0); Serial.print(",");
  Serial.print("\"pwm\":"); Serial.print(shadingPwm);
  Serial.println("}}");
}
`;
};