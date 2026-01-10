import { Card, CardBody, CircularProgress } from "@heroui/react";
import type { SensorState } from "../../api/types";

interface HumidityGaugeProps {
  entityId: string;
  getEntity: <T>(id: string) => T | undefined;
}

export function HumidityGauge({ entityId, getEntity }: HumidityGaugeProps) {
  const entity = getEntity<SensorState>(entityId);
  const humidity = typeof entity?.state === "number" ? entity.state : NaN;

  return (
    <Card>
      <CardBody className="flex flex-col items-center py-4">
        <CircularProgress
          value={isNaN(humidity) ? 0 : humidity}
          size="lg"
          color="primary"
          showValueLabel
          valueLabel={isNaN(humidity) ? "--" : `${humidity.toFixed(0)}%`}
        />
        <span className="mt-2 text-xs text-zinc-400">Humidity</span>
      </CardBody>
    </Card>
  );
}
