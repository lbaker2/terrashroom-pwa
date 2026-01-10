import { Card, CardBody, Button, Chip } from "@heroui/react";
import type { BinarySensorState } from "../../api/types";
import { TerrashroomClient } from "../../api/client";
import { ENTITY_IDS } from "../../api/types";

interface WaterLevelIndicatorProps {
  entityId: string;
  getEntity: <T>(id: string) => T | undefined;
  client: TerrashroomClient | null;
}

export function WaterLevelIndicator({
  entityId,
  getEntity,
  client,
}: WaterLevelIndicatorProps) {
  const entity = getEntity<BinarySensorState>(entityId);
  const isLow = entity?.state === "ON";

  const handleCheckWater = async () => {
    if (!client) return;
    try {
      await client.pressButton(
        ENTITY_IDS.READ_WATER_LEVEL.replace("button-", "")
      );
    } catch (e) {
      console.error("Failed to check water level:", e);
    }
  };

  return (
    <Card className="mx-4">
      <CardBody className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium">Water Level</span>
          <Chip color={isLow ? "danger" : "success"} size="sm" variant="flat">
            {isLow ? "Low" : "OK"}
          </Chip>
        </div>
        <Button size="sm" variant="bordered" onPress={handleCheckWater}>
          Check
        </Button>
      </CardBody>
    </Card>
  );
}
