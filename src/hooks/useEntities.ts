import { useState, useEffect, useCallback, useRef } from "react";
import { TerrashroomClient } from "../api/client";

const DEFAULT_POLL_INTERVAL = 2000;

export function useEntities(
  client: TerrashroomClient | null,
  connected: boolean,
  pollInterval = DEFAULT_POLL_INTERVAL
) {
  const [entities, setEntities] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<number | null>(null);

  const fetchEntities = useCallback(async () => {
    if (!client || !connected) return;
    try {
      const state = await client.getState();
      setEntities(state);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to fetch state");
    } finally {
      setLoading(false);
    }
  }, [client, connected]);

  useEffect(() => {
    if (!client || !connected) {
      // Clear entities when disconnected
      setEntities([]);
      setLoading(false);
      return;
    }

    fetchEntities();
    intervalRef.current = window.setInterval(fetchEntities, pollInterval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [client, connected, fetchEntities, pollInterval]);

  const getEntity = useCallback(
    <T = unknown>(id: string): T | undefined => {
      return entities.find((e) => (e as { id?: string }).id === id) as
        | T
        | undefined;
    },
    [entities]
  );

  return {
    entities,
    loading,
    error,
    refresh: fetchEntities,
    getEntity,
  };
}
