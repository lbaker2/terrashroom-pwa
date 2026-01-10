import { useState, useEffect, useRef } from "react";
import { Card, CardBody, Slider, Switch } from "@heroui/react";
import { TerrashroomClient } from "../../api/client";
import type { NumberState, SwitchState } from "../../api/types";

interface BlowerControlProps {
  speedEntityId: string;
  enableEntityId: string;
  getEntity: <T>(id: string) => T | undefined;
  client: TerrashroomClient | null;
}

export function BlowerControl({
  speedEntityId,
  enableEntityId,
  getEntity,
  client,
}: BlowerControlProps) {
  const speedEntity = getEntity<NumberState>(speedEntityId);
  const enableEntity = getEntity<SwitchState>(enableEntityId);

  const isEnabled = enableEntity?.state === "ON";
  const currentSpeed = speedEntity?.value ?? 0.392;
  const minSpeed = speedEntity?.min_value ?? 0.392;
  const maxSpeed = speedEntity?.max_value ?? 1.0;

  const [localSpeed, setLocalSpeed] = useState(currentSpeed);
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    setLocalSpeed(currentSpeed);
  }, [currentSpeed]);

  const handleSpeedChange = (value: number | number[]) => {
    const speed = Array.isArray(value) ? value[0] : value;
    setLocalSpeed(speed);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = window.setTimeout(async () => {
      try {
        await client?.setNumber(speedEntityId.replace("number-", ""), speed);
      } catch (e) {
        console.error("Failed to set blower speed:", e);
      }
    }, 250);
  };

  const handleToggle = async (enabled: boolean) => {
    const id = enableEntityId.replace("switch-", "");
    try {
      if (enabled) {
        await client?.switchOn(id);
      } else {
        await client?.switchOff(id);
      }
    } catch (e) {
      console.error("Failed to toggle blower:", e);
    }
  };

  return (
    <Card>
      <CardBody className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Blower</span>
          <Switch isSelected={isEnabled} onValueChange={handleToggle} size="sm" />
        </div>
        <Slider
          label="Speed"
          step={0.01}
          minValue={minSpeed}
          maxValue={maxSpeed}
          value={localSpeed}
          onChange={handleSpeedChange}
          isDisabled={!isEnabled}
          className="max-w-full"
          formatOptions={{ style: "percent" }}
        />
      </CardBody>
    </Card>
  );
}
