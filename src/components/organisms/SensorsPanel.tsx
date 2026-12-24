import type { ReactElement } from 'react';
import { LevelValue } from '@/components/atoms/LevelValue';
import { Meter } from '@/components/atoms/Meter';
import { Panel } from '@/components/atoms/Panel';
import { EmptyState } from '@/components/molecules/EmptyState';
import { useI18n } from '@/i18n/I18nProvider';
import { formatSensorName, readSensor } from '@/services/sensors';
import type { SensorSnapshot } from '@/types/system';

interface SensorsPanelProps {
  sensors: SensorSnapshot[];
}

export function SensorsPanel({ sensors }: SensorsPanelProps): ReactElement {
  const { t, format } = useI18n();

  return (
    <Panel title={t.sensors.title}>
      {sensors.length > 0 ? (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-x-5 gap-y-1.5">
          {sensors.map((sensor, index) => {
            const reading = readSensor(sensor);
            const name = formatSensorName(sensor.name, t.sensors);
            return (
              <li
                key={`${sensor.name}-${index}`}
                title={t.sensors.limits(format.temperature(reading.warningAt), format.temperature(reading.criticalAt))}
              >
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="truncate text-ink-muted">{name}</span>
                  <LevelValue
                    value={reading.temperature === null ? reading.raw : format.temperature(reading.temperature)}
                    level={reading.level}
                  />
                </div>
                <Meter
                  label={t.sensors.meter(name)}
                  value={(reading.temperature ?? 0) / reading.criticalAt}
                  level={reading.level}
                  className="mt-0.5 h-1"
                />
              </li>
            );
          })}
        </ul>
      ) : <EmptyState message={t.sensors.empty} snapInterface="hardware-observe" />}
    </Panel>
  );
}
