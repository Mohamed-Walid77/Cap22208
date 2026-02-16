export interface SensorReadings {
  temperature: number;
  humidity: number;
  lightLevel: number; // 0-100%
  soilMoisture: number; // 0-100%
  lastTemperature: number;
}

export interface CalculatedMetrics {
  vpd: number;
  stressScore: number;
  shadingPwm: number; // 0-255
  pumpStatus: boolean;
  alert: string | null;
}

export enum TabView {
  DASHBOARD = 'DASHBOARD',
  CODE = 'CODE',
  LOGIC = 'LOGIC'
}
