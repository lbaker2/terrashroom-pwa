import { Card, CardBody, Switch } from "@heroui/react";
import { TerrashroomClient } from "../../api/client";
import type { SwitchState } from "../../api/types";

interface SwitchControlProps {
  label: string;
  entityId: string;
  getEntity: <T>(id: string) => T | undefined;
  client: TerrashroomClient | null;
}

export function SwitchControl({
  label,
  entityId,
  getEntity,
  client,
}: SwitchControlProps) {
  const entity = getEntity<SwitchState>(entityId);
  const isOn = entity?.state === "ON";

  const handleToggle = async (enabled: boolean) => {
    const id = entityId.replace("switch-", "");
    try {
      if (enabled) {
        await client?.switchOn(id);
      } else {
        await client?.switchOff(id);
      }
    } catch (e) {
      console.error(`Failed to toggle ${label}:`, e);
    }
  };

  return (
    <Card>
      <CardBody className="flex flex-row items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        <Switch isSelected={isOn} onValueChange={handleToggle} size="sm" />
      </CardBody>
    </Card>
  );
}
