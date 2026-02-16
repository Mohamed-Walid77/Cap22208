import { SensorReadings, CalculatedMetrics } from '../types';

export const calculateVPD = (temp: number, hum: number): number => {
  // Saturation Vapor Pressure (kPa)
  const svp = 0.6108 * Math.exp((17.27 * temp) / (temp + 237.3));
  // Actual Vapor Pressure (kPa)
  const avp = svp * (hum / 100);
  return svp - avp;
};

export const calculateStressScore = (
  vpd: number,
  temp: number,
  light: number,
  moisture: number
): number => {
  // Ideal Ranges for Leafy Greens (Lettuce/Arugula)
  // Temp: 18-24°C
  // VPD: 0.8 - 1.2 kPa
  // Moisture: > 60%
  // Light: Moderate (avoid extreme peaks)

  let stress = 0;

  // 1. Temperature Stress (Weight: 40%)
  const idealTemp = 20;
  const tempDiff = Math.abs(temp - idealTemp);
  const tempStress = Math.min(100, (tempDiff / 10) * 100); // 10 degrees off = 100% stress

  // 2. VPD Stress (Weight: 30%)
  // Ideal VPD ~ 1.0. 
  const vpdDiff = Math.abs(vpd - 1.0);
  const vpdStress = Math.min(100, (vpdDiff / 1.0) * 100);

  // 3. Moisture Stress (Weight: 30%)
  // Below 40% is critical stress, above 80% is low stress
  const moistureStress = moisture < 40 ? 100 : moisture < 70 ? 50 : 0;

  // 4. Light Multiplier (Amplifies Temp stress)
  const lightFactor = light > 80 ? 1.2 : 1.0;

  stress = (tempStress * 0.4 + vpdStress * 0.3 + moistureStress * 0.3) * lightFactor;
  
  return Math.min(100, Math.max(0, stress));
};

export const simulateControlSystem = (readings: SensorReadings): CalculatedMetrics => {
  const { temperature, humidity, lightLevel, soilMoisture, lastTemperature } = readings;
  
  const vpd = calculateVPD(temperature, humidity);
  const stressScore = calculateStressScore(vpd, temperature, lightLevel, soilMoisture);
  
  // Predictive Shading Logic (Derivative Control)
  // Check rate of change
  const rateOfChange = temperature - lastTemperature;
  
  let shadingPwm = 0;
  
  // Base PWM on Light Level
  if (lightLevel > 70) {
    shadingPwm = 150;
  }
  
  // Add Derivative component: If temp is rising fast, deploy shade faster
  if (rateOfChange > 0.5) {
    shadingPwm += 105; // Max out
  } else if (temperature > 25) {
    shadingPwm = 255; // Full shade if too hot
  } else if (temperature < 15) {
    shadingPwm = 0; // Retract shade to warm up
  }

  shadingPwm = Math.min(255, Math.max(0, shadingPwm));

  // Intelligent Irrigation
  // Trigger if moisture is low, but be careful if VPD is low (humid air means less transpiration)
  let pumpStatus = false;
  
  // If moisture is critical, water regardless
  if (soilMoisture < 30) {
    pumpStatus = true;
  } 
  // If moisture is moderate, only water if VPD is high (plant is thirsty/transpiring)
  else if (soilMoisture < 60 && vpd > 0.8) {
    pumpStatus = true;
  }

  // Diagnostic Check
  let alert = null;
  if (temperature < -10 || temperature > 60) alert = "SENSOR FAULT: DHT22 (Temp Outlier)";
  if (humidity < 0 || humidity > 100) alert = "SENSOR FAULT: DHT22 (Hum Outlier)";
  if (soilMoisture < 0 || soilMoisture > 100) alert = "SENSOR FAULT: Soil Sensor Disconnected";

  return {
    vpd,
    stressScore,
    shadingPwm,
    pumpStatus,
    alert
  };
};
