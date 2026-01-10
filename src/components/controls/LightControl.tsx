import { useState, useEffect, useRef } from "react";
import { Card, CardBody, Slider, Switch, Select, SelectItem } from "@heroui/react";
import type { SharedSelection } from "@heroui/react";
import { TerrashroomClient } from "../../api/client";
import type { LightState, SelectState } from "../../api/types";

interface LightControlProps {
  baseEntityId: string;
  canopyEntityId: string;
  animationSelectId: string;
  getEntity: <T>(id: string) => T | undefined;
  client: TerrashroomClient | null;
}

export function LightControl({
  baseEntityId,
  canopyEntityId,
  animationSelectId,
  getEntity,
  client,
}: LightControlProps) {
  const baseEntity = getEntity<LightState>(baseEntityId);
  const canopyEntity = getEntity<LightState>(canopyEntityId);
  const animationEntity = getEntity<SelectState>(animationSelectId);

  const baseOn = baseEntity?.state === "ON";
  const canopyOn = canopyEntity?.state === "ON";
  const baseBrightness = baseEntity?.brightness ?? 0;
  const canopyBrightness = canopyEntity?.brightness ?? 0;

  const baseNormalized = Math.round((baseBrightness / 255) * 100);
  const canopyNormalized = Math.round((canopyBrightness / 255) * 100);

  const [localBaseBrightness, setLocalBaseBrightness] = useState(baseNormalized);
  const [localCanopyBrightness, setLocalCanopyBrightness] = useState(canopyNormalized);
  const debounceBaseRef = useRef<number | null>(null);
  const debounceCanopyRef = useRef<number | null>(null);

  useEffect(() => {
    setLocalBaseBrightness(baseNormalized);
  }, [baseNormalized]);

  useEffect(() => {
    setLocalCanopyBrightness(canopyNormalized);
  }, [canopyNormalized]);

  const handleBaseBrightness = (value: number | number[]) => {
    const percent = Array.isArray(value) ? value[0] : value;
    setLocalBaseBrightness(percent);

    if (debounceBaseRef.current) clearTimeout(debounceBaseRef.current);
    debounceBaseRef.current = window.setTimeout(async () => {
      try {
        await client?.lightOn(
          baseEntityId.replace("light-", ""),
          Math.round((percent / 100) * 255)
        );
      } catch (e) {
        console.error("Failed to set base light brightness:", e);
      }
    }, 250);
  };

  const handleCanopyBrightness = (value: number | number[]) => {
    const percent = Array.isArray(value) ? value[0] : value;
    setLocalCanopyBrightness(percent);

    if (debounceCanopyRef.current) clearTimeout(debounceCanopyRef.current);
    debounceCanopyRef.current = window.setTimeout(async () => {
      try {
        await client?.lightOn(
          canopyEntityId.replace("light-", ""),
          Math.round((percent / 100) * 255)
        );
      } catch (e) {
        console.error("Failed to set canopy light brightness:", e);
      }
    }, 250);
  };

  const handleBaseToggle = async (enabled: boolean) => {
    const id = baseEntityId.replace("light-", "");
    try {
      if (enabled) {
        await client?.lightOn(id, localBaseBrightness > 0 ? Math.round((localBaseBrightness / 100) * 255) : 255);
      } else {
        await client?.lightOff(id);
      }
    } catch (e) {
      console.error("Failed to toggle base lights:", e);
    }
  };

  const handleCanopyToggle = async (enabled: boolean) => {
    const id = canopyEntityId.replace("light-", "");
    try {
      if (enabled) {
        await client?.lightOn(id, localCanopyBrightness > 0 ? Math.round((localCanopyBrightness / 100) * 255) : 255);
      } else {
        await client?.lightOff(id);
      }
    } catch (e) {
      console.error("Failed to toggle canopy lights:", e);
    }
  };

  const handleAnimationChange = async (keys: SharedSelection) => {
    if (keys === "all" || keys.size === 0) return;
    const selected = String(Array.from(keys)[0]);
    try {
      await client?.setSelect(
        animationSelectId.replace("select-", ""),
        selected
      );
    } catch (e) {
      console.error("Failed to set animation:", e);
    }
  };

  const animationOptions = animationEntity?.options ?? [];
  const currentAnimation = animationEntity?.state ?? "";

  return (
    <Card>
      <CardBody className="space-y-6">
        <h3 className="text-sm font-semibold text-zinc-200">LED Lights</h3>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm">Base Lights</span>
            <Switch isSelected={baseOn} onValueChange={handleBaseToggle} size="sm" />
          </div>
          <Slider
            label="Brightness"
            step={1}
            minValue={0}
            maxValue={100}
            value={localBaseBrightness}
            onChange={handleBaseBrightness}
            isDisabled={!baseOn}
            className="max-w-full"
            formatOptions={{ style: "percent", maximumFractionDigits: 0 }}
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm">Canopy Lights</span>
            <Switch isSelected={canopyOn} onValueChange={handleCanopyToggle} size="sm" />
          </div>
          <Slider
            label="Brightness"
            step={1}
            minValue={0}
            maxValue={100}
            value={localCanopyBrightness}
            onChange={handleCanopyBrightness}
            isDisabled={!canopyOn}
            className="max-w-full"
            formatOptions={{ style: "percent", maximumFractionDigits: 0 }}
          />
        </div>

        {animationOptions.length > 0 && (
          <Select
            label="Animation"
            selectedKeys={currentAnimation ? new Set([currentAnimation]) : new Set()}
            onSelectionChange={handleAnimationChange}
            size="sm"
          >
            {animationOptions.map((option) => (
              <SelectItem key={option}>{option}</SelectItem>
            ))}
          </Select>
        )}
      </CardBody>
    </Card>
  );
}
