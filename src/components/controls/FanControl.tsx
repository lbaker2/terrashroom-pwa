import { useState, useEffect, useRef } from "react";
import { Card, CardBody, Slider, Switch } from "@heroui/react";
import { TerrashroomClient } from "../../api/client";
import type { LightState } from "../../api/types";

interface FanControlProps {
  label: string;
  entityId: string;
  getEntity: <T>(id: string) => T | undefined;
  client: TerrashroomClient | null;
}

export function FanControl({
  label,
  entityId,
  getEntity,
  client,
}: FanControlProps) {
  const entity = getEntity<LightState>(entityId);
  const isOn = entity?.state === "ON";
  const brightness = entity?.brightness ?? 0;
  const normalizedBrightness = Math.round((brightness / 255) * 100);

  const [localBrightness, setLocalBrightness] = useState(normalizedBrightness);
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    setLocalBrightness(normalizedBrightness);
  }, [normalizedBrightness]);

  const handleBrightnessChange = (value: number | number[]) => {
    const percent = Array.isArray(value) ? value[0] : value;
    setLocalBrightness(percent);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = window.setTimeout(async () => {
      const brightnessValue = Math.round((percent / 100) * 255);
      try {
        await client?.lightOn(
          entityId.replace("light-", ""),
          brightnessValue
        );
      } catch (e) {
        console.error("Failed to set fan speed:", e);
      }
    }, 250);
  };

  const handleToggle = async (enabled: boolean) => {
    const id = entityId.replace("light-", "");
    try {
      if (enabled) {
        await client?.lightOn(id, localBrightness > 0 ? Math.round((localBrightness / 100) * 255) : 255);
      } else {
        await client?.lightOff(id);
      }
    } catch (e) {
      console.error("Failed to toggle fan:", e);
    }
  };

  return (
    <Card>
      <CardBody className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">{label}</span>
          <Switch isSelected={isOn} onValueChange={handleToggle} size="sm" />
        </div>
        <Slider
          label="Speed"
          step={1}
          minValue={0}
          maxValue={100}
          value={localBrightness}
          onChange={handleBrightnessChange}
          isDisabled={!isOn}
          className="max-w-full"
          formatOptions={{ style: "percent", maximumFractionDigits: 0 }}
        />
      </CardBody>
    </Card>
  );
}
