import { Card, CardBody, CircularProgress } from "@heroui/react";
import type { SensorState } from "../../api/types";

interface TemperatureGaugeProps {
  entityId: string;
  getEntity: <T>(id: string) => T | undefined;
}

export function TemperatureGauge({
  entityId,
  getEntity,
}: TemperatureGaugeProps) {
  const entity = getEntity<SensorState>(entityId);
  const temp = typeof entity?.state === "number" ? entity.state : NaN;
  const unit = entity?.unit_of_measurement ?? "°F";

  // Normalize to 0-100 for gauge (assuming 50-90°F range for mushrooms)
  const normalized = isNaN(temp)
    ? 0
    : Math.min(100, Math.max(0, ((temp - 50) / 40) * 100));

  return (
    <Card>
      <CardBody className="flex flex-col items-center py-4">
        <CircularProgress
          value={normalized}
          size="lg"
          color="primary"
          showValueLabel
          valueLabel={isNaN(temp) ? "--" : `${temp.toFixed(1)}${unit}`}
        />
        <span className="mt-2 text-xs text-zinc-400">Temperature</span>
      </CardBody>
    </Card>
  );
}
