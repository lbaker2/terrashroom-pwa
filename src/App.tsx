import { useDevice } from "./hooks/useDevice";
import { useEventSource } from "./hooks/useEventSource";
import { AppShell } from "./components/layout/AppShell";
import { ConnectionSettings } from "./components/ConnectionSettings";
import { StatusBar } from "./components/layout/StatusBar";
import { TemperatureGauge } from "./components/sensors/TemperatureGauge";
import { HumidityGauge } from "./components/sensors/HumidityGauge";
import { WaterLevelIndicator } from "./components/sensors/WaterLevelIndicator";
import { BlowerControl } from "./components/controls/BlowerControl";
import { SwitchControl } from "./components/controls/SwitchControl";
import { FanControl } from "./components/controls/FanControl";
import { LightControl } from "./components/controls/LightControl";
import { ENTITY_IDS } from "./api/types";

export default function App() {
  const {
    client,
    connected,
    error,
    config,
    hasCredentials,
    updateConfig,
    connect,
    disconnect
  } = useDevice();
  const { getEntity, refresh } = useEventSource(client, connected);

  return (
    <AppShell>
      <StatusBar
        connected={connected}
        ip={config.ip}
        error={error}
        onRefresh={refresh}
      />

      {/* Connection Settings */}
      <div className="p-4">
        <ConnectionSettings
          ip={config.ip}
          connected={connected}
          error={error}
          hasCredentials={hasCredentials}
          onUpdateConfig={updateConfig}
          onConnect={connect}
          onDisconnect={disconnect}
        />
      </div>

      {/* Only show controls when connected */}
      {connected ? (
        <>
          {/* Sensor readouts */}
          <section className="grid grid-cols-2 gap-4 p-4">
            <TemperatureGauge
              entityId={ENTITY_IDS.CHAMBER_TEMP_F}
              getEntity={getEntity}
            />
            <HumidityGauge
              entityId={ENTITY_IDS.CHAMBER_HUMIDITY}
              getEntity={getEntity}
            />
          </section>

          <WaterLevelIndicator
            entityId={ENTITY_IDS.WATER_LEVEL}
            getEntity={getEntity}
            client={client}
          />

          {/* Primary controls */}
          <section className="space-y-4 p-4">
            <BlowerControl
              speedEntityId={ENTITY_IDS.BLOWER_SPEED}
              enableEntityId={ENTITY_IDS.BLOWER_ENABLE}
              getEntity={getEntity}
              client={client}
            />

            <FanControl
              label="Fan 1 (Exhaust)"
              entityId={ENTITY_IDS.FAN1}
              getEntity={getEntity}
              client={client}
            />

            <FanControl
              label="Fan 2 (Intake)"
              entityId={ENTITY_IDS.FAN2}
              getEntity={getEntity}
              client={client}
            />
          </section>

          {/* Switches */}
          <section className="grid grid-cols-2 gap-4 p-4">
            <SwitchControl
              label="UV LED"
              entityId={ENTITY_IDS.UV_LED}
              getEntity={getEntity}
              client={client}
            />
            <SwitchControl
              label="Camera"
              entityId={ENTITY_IDS.CAMERA_POWER}
              getEntity={getEntity}
              client={client}
            />
          </section>

          {/* Addressable lights */}
          <section className="p-4">
            <LightControl
              baseEntityId={ENTITY_IDS.BASE_LIGHTS}
              canopyEntityId={ENTITY_IDS.CANOPY_LIGHTS}
              animationSelectId={ENTITY_IDS.DEFAULT_ANIMATION}
              getEntity={getEntity}
              client={client}
            />
          </section>
        </>
      ) : (
        <div className="flex items-center justify-center p-8 text-gray-500">
          <p className="text-center">
            Connect to your Terrashroom device to view sensor data and control settings.
          </p>
        </div>
      )}
    </AppShell>
  );
}
