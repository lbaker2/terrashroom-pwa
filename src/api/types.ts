// Based on ESPHome REST API + terrashroom.yaml entities

export interface DeviceInfo {
  name: string;
  friendly_name: string;
  version: string;
  ip: string;
}

// Entity state from /json endpoint
export interface EntityState {
  id: string;
  name: string;
  state: string | number | boolean;
  value?: number;
}

// Sensor entities
export interface SensorState extends EntityState {
  unit_of_measurement: string;
  accuracy_decimals: number;
}

// Light entities (monochromatic fans + RGB addressable)
export interface LightState extends EntityState {
  state: "ON" | "OFF";
  brightness?: number;
  color?: {
    r: number;
    g: number;
    b: number;
  };
  effect?: string;
}

// Switch entities
export interface SwitchState extends EntityState {
  state: "ON" | "OFF";
}

// Number entities (blower speed slider)
export interface NumberState extends EntityState {
  value: number;
  min_value: number;
  max_value: number;
  step: number;
  mode: "slider" | "box";
}

// Select entities (LED animation selector)
export interface SelectState extends EntityState {
  state: string;
  options: string[];
}

// Binary sensor (water level)
export interface BinarySensorState extends EntityState {
  state: "ON" | "OFF";
  device_class?: string;
}

// Terrashroom-specific entity IDs (from actual ESPHome API)
export const ENTITY_IDS = {
  // Sensors
  CHAMBER_TEMP_C: "sensor-temperature_celsius",
  CHAMBER_TEMP_F: "sensor-temperature",
  CHAMBER_HUMIDITY: "sensor-humidity",
  IP_ADDRESS: "text_sensor-terrashroom_chamber_ip",

  // Lights (PWM outputs exposed as monochromatic lights)
  FAN1: "light-fan_1",
  FAN2: "light-fan_2",
  BLOWER: "light-blower",
  ATOMIZER: "light-atomizer",
  HEATER: "light-heater",

  // Addressable lights
  BASE_LIGHTS: "light-base_lights",
  CANOPY_LIGHTS: "light-canopy_lights",

  // Switches
  BLOWER_ENABLE: "switch-blower_enable",
  UV_LED: "switch-uv_led",
  CAMERA_POWER: "switch-camera_power",
  TESTING_ANIMATION: "switch-testing_animation",

  // Numbers
  BLOWER_SPEED: "number-blower_speed",

  // Selects
  DEFAULT_ANIMATION: "select-default_animation",

  // Binary sensors
  WATER_LEVEL: "binary_sensor-water_level_low",

  // Buttons
  READ_WATER_LEVEL: "button-read_water_level",
} as const;
