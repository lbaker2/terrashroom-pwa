// ESPHome REST API endpoints
// Base URL will be configured per-device

export const ENDPOINTS = {
  // Server-Sent Events for real-time updates
  EVENTS: "/events",

  // Individual entity endpoints (add ?detail=all for full info)
  ENTITY: (type: string, id: string) => `/${type}/${id}`,

  // Lights
  LIGHT_TURN_ON: (id: string) => `/light/${id}/turn_on`,
  LIGHT_TURN_OFF: (id: string) => `/light/${id}/turn_off`,
  LIGHT_TOGGLE: (id: string) => `/light/${id}/toggle`,

  // Switches
  SWITCH_TURN_ON: (id: string) => `/switch/${id}/turn_on`,
  SWITCH_TURN_OFF: (id: string) => `/switch/${id}/turn_off`,
  SWITCH_TOGGLE: (id: string) => `/switch/${id}/toggle`,

  // Numbers
  NUMBER_SET: (id: string) => `/number/${id}/set`,

  // Selects
  SELECT_SET: (id: string) => `/select/${id}/set`,

  // Buttons
  BUTTON_PRESS: (id: string) => `/button/${id}/press`,
} as const;
