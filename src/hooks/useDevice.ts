import { useState, useCallback, useMemo } from "react";
import { TerrashroomClient } from "../api/client";
import { useLocalStorage } from "./useLocalStorage";

// Only store non-sensitive config in localStorage
interface StoredConfig {
  ip: string;
}

// Auth credentials kept in memory only (never persisted)
interface AuthCredentials {
  username: string;
  password: string;
}

const DEFAULT_IP = "192.168.4.50"; // ESPHome uses port 80 by default

export function useDevice() {
  // IP is safe to persist
  const [storedConfig, setStoredConfig] = useLocalStorage<StoredConfig>(
    "terrashroom-device",
    { ip: DEFAULT_IP }
  );

  // Credentials are kept in memory only - cleared on page refresh
  const [credentials, setCredentials] = useState<AuthCredentials | null>(null);

  // Client is derived from IP and credentials
  const client = useMemo(() => {
    const baseUrl = import.meta.env.DEV ? "/api" : `http://${storedConfig.ip}`;
    const auth = credentials || undefined;
    return new TerrashroomClient(baseUrl, auth);
  }, [storedConfig.ip, credentials]);

  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateConfig = useCallback((ip: string) => {
    setStoredConfig({ ip });
  }, [setStoredConfig]);

  const connect = useCallback(async (username: string, password: string) => {
    // Test connection with new credentials before updating state
    const baseUrl = `http://${storedConfig.ip}`;
    const authToTest = password ? { username, password } : undefined;
    const tempClient = new TerrashroomClient(baseUrl, authToTest);

    try {
      await tempClient.getState();
      // Only update credentials if connection succeeds
      const newCredentials = password ? { username, password } : null;
      setCredentials(newCredentials);
      setConnected(true);
      setError(null);
      return true;
    } catch (e) {
      setConnected(false);
      setError(e instanceof Error ? e.message : "Authentication failed");
      // Don't store invalid credentials
      setCredentials(null);
      return false;
    }
  }, [storedConfig.ip]);

  const disconnect = useCallback(() => {
    setCredentials(null);
    setConnected(false);
    setError(null);
  }, []);

  const testConnection = useCallback(async () => {
    try {
      await client.getState();
      setConnected(true);
      setError(null);
      return true;
    } catch (e) {
      setConnected(false);
      setError(e instanceof Error ? e.message : "Connection failed");
      return false;
    }
  }, [client]);

  return {
    config: storedConfig,
    client,
    connected,
    error,
    hasCredentials: credentials !== null,
    updateConfig,
    connect,
    disconnect,
    testConnection,
  };
}
