import { ENDPOINTS } from "./endpoints";

export class TerrashroomClient {
  private baseUrl: string;
  private auth?: { username: string; password: string };

  constructor(baseUrl: string, auth?: { username: string; password: string }) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.auth = auth;
  }

  private get headers(): HeadersInit {
    const headers: HeadersInit = {
      "Accept": "*/*",
      "Content-Type": "application/json",
    };
    if (this.auth) {
      headers["Authorization"] =
        "Basic " + btoa(`${this.auth.username}:${this.auth.password}`);
    }
    return headers;
  }

  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    const headers = {
      ...this.headers,
      ...(options?.headers || {})
    };

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
      // Important for ESPHome API - don't send cookies, only use Basic Auth
      mode: 'cors'
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const text = await response.text();
    return text ? JSON.parse(text) : ({} as T);
  }

  async getState(): Promise<Record<string, unknown>[]> {
    // ESPHome doesn't have a single JSON endpoint
    // We need to fetch each entity individually with GET requests

    // Define all entities to fetch with their types
    const entityList = [
      // Sensors
      { type: 'sensor', id: 'temperature' },
      { type: 'sensor', id: 'temperature_celsius' },
      { type: 'sensor', id: 'humidity' },
      // Binary sensors
      { type: 'binary_sensor', id: 'water_level_low' },
      // Lights
      { type: 'light', id: 'fan_1' },
      { type: 'light', id: 'fan_2' },
      { type: 'light', id: 'blower' },
      { type: 'light', id: 'atomizer' },
      { type: 'light', id: 'heater' },
      { type: 'light', id: 'base_lights' },
      { type: 'light', id: 'canopy_lights' },
      // Switches
      { type: 'switch', id: 'blower_enable' },
      { type: 'switch', id: 'uv_led' },
      { type: 'switch', id: 'camera_power' },
      { type: 'switch', id: 'testing_animation' },
      // Numbers
      { type: 'number', id: 'blower_speed' },
      // Selects
      { type: 'select', id: 'default_animation' },
      // Text sensors
      { type: 'text_sensor', id: 'terrashroom_chamber_ip' },
    ];

    // Fetch all entities in parallel with GET requests
    const promises = entityList.map(async ({ type, id }) => {
      try {
        // Use GET method explicitly
        const data = await this.request<Record<string, unknown>>(
          `/${type}/${id}?detail=all`,
          { method: 'GET' }
        );
        // Format the response to match our expected structure
        return {
          ...data,
          id: `${type}-${id}`,
          entity_id: id,
          type,
        } as Record<string, unknown>;
      } catch (e) {
        console.error(`Failed to fetch ${type}/${id}:`, e);
        return null;
      }
    });

    const results = await Promise.all(promises);
    return results.filter((e) => e !== null) as Record<string, unknown>[];
  }

  // Create an EventSource connection for real-time updates
  createEventSource(): EventSource {
    if (import.meta.env.DEV) {
      return new EventSource("/events");
    }
    const url = `${this.baseUrl}/events`;

    // ESPHome EventSource doesn't support Authorization header
    // We need to include credentials in the URL for Basic Auth
    if (this.auth) {
      // Extract protocol and host
      const urlObj = new URL(url);
      urlObj.username = this.auth.username;
      urlObj.password = this.auth.password;
      return new EventSource(urlObj.toString());
    }

    return new EventSource(url);
  }

  async lightOn(
    id: string,
    brightness?: number,
    color?: { r: number; g: number; b: number }
  ) {
    const params = new URLSearchParams();
    if (brightness !== undefined) params.set("brightness", String(brightness));
    if (color) {
      params.set("r", String(color.r));
      params.set("g", String(color.g));
      params.set("b", String(color.b));
    }
    const query = params.toString() ? `?${params}` : "";
    return this.request(`${ENDPOINTS.LIGHT_TURN_ON(id)}${query}`, {
      method: "POST",
    });
  }

  async lightOff(id: string) {
    return this.request(ENDPOINTS.LIGHT_TURN_OFF(id), { method: "POST" });
  }

  async lightToggle(id: string) {
    return this.request(ENDPOINTS.LIGHT_TOGGLE(id), { method: "POST" });
  }

  async switchOn(id: string) {
    return this.request(ENDPOINTS.SWITCH_TURN_ON(id), { method: "POST" });
  }

  async switchOff(id: string) {
    return this.request(ENDPOINTS.SWITCH_TURN_OFF(id), { method: "POST" });
  }

  async switchToggle(id: string) {
    return this.request(ENDPOINTS.SWITCH_TOGGLE(id), { method: "POST" });
  }

  async setNumber(id: string, value: number) {
    return this.request(`${ENDPOINTS.NUMBER_SET(id)}?value=${value}`, {
      method: "POST",
    });
  }

  async setSelect(id: string, option: string) {
    return this.request(
      `${ENDPOINTS.SELECT_SET(id)}?option=${encodeURIComponent(option)}`,
      { method: "POST" }
    );
  }

  async pressButton(id: string) {
    return this.request(ENDPOINTS.BUTTON_PRESS(id), { method: "POST" });
  }
}
