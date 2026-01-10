import { useState, useEffect, useCallback, useRef } from "react";
import { TerrashroomClient } from "../api/client";

export function useEventSource(
  client: TerrashroomClient | null,
  connected: boolean
) {
  const [entities, setEntities] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  // Parse ESPHome event data
  const parseEventData = useCallback((data: string) => {
    try {
      const parsed = JSON.parse(data);

      // ESPHome sends state updates with id and state
      if (parsed.id && parsed.state !== undefined) {
        setEntities((prevEntities) => {
          const existingIndex = prevEntities.findIndex(
            (e) => (e as any).id === parsed.id
          );

          if (existingIndex >= 0) {
            // Update existing entity
            const updated = [...prevEntities];
            updated[existingIndex] = {
              ...updated[existingIndex],
              ...parsed
            };
            return updated;
          } else {
            // Add new entity
            return [...prevEntities, parsed];
          }
        });
      }
    } catch (e) {
      console.error("Failed to parse event data:", e);
    }
  }, []);

  // Initialize EventSource connection
  const connect = useCallback(() => {
    if (!client || !connected) return;

    // Close existing connection if any
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    try {
      // Use the client's createEventSource method which handles auth
      const eventSource = client.createEventSource();
      eventSourceRef.current = eventSource;

      // Handle connection open
      eventSource.onopen = () => {
        console.log("EventSource connected");
        setLoading(false);
        setError(null);
      };

      // Handle messages
      eventSource.onmessage = (event) => {
        console.log("EventSource message:", event.data);
        parseEventData(event.data);
      };

      // Handle specific event types
      eventSource.addEventListener('state', (event: any) => {
        console.log("State event:", event.data);
        parseEventData(event.data);
      });

      // Handle errors (including CORS)
      eventSource.onerror = (error) => {
        console.error("EventSource error (likely CORS issue):", error);

        // Close the EventSource to prevent reconnection attempts
        eventSource.close();
        eventSourceRef.current = null;

        // Don't set error message for CORS issues - just silently fall back to polling
        console.log("EventSource blocked by CORS, using polling fallback");
      };
    } catch (e) {
      console.error("Failed to create EventSource:", e);
      // Silently fail and rely on polling
      eventSourceRef.current = null;
    }
  }, [client, connected, parseEventData]);

  // Setup and cleanup
  useEffect(() => {
    if (client && connected) {
      // First, fetch initial state
      const fetchInitialState = async () => {
        try {
          const state = await client.getState();
          setEntities(state);
          setLoading(false);
        } catch (e) {
          console.error("Failed to fetch initial state:", e);
          setError(e instanceof Error ? e.message : "Failed to fetch state");
          setLoading(false);
        }
      };

      fetchInitialState().then(() => {
        // Then connect to EventSource for updates
        connect();
      });
    } else {
      // Cleanup when disconnected
      setEntities([]);
      setLoading(false);
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    }

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, [client, connected, connect]);

  const getEntity = useCallback(
    <T = unknown>(id: string): T | undefined => {
      return entities.find((e) => (e as { id?: string }).id === id) as
        | T
        | undefined;
    },
    [entities]
  );

  const refresh = useCallback(async () => {
    if (!client || !connected) return;

    setLoading(true);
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

  return {
    entities,
    loading,
    error,
    refresh,
    getEntity,
  };
}