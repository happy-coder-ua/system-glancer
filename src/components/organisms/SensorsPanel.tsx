import type { ReactElement } from 'react';
import { LevelValue } from '@/components/atoms/LevelValue';
import { Meter } from '@/components/atoms/Meter';
import { Panel } from '@/components/atoms/Panel';
import { EmptyState } from '@/components/molecules/EmptyState';
import { formatTemperature } from '@/services/format';
import { readSensor } from '@/services/sensors';
import type { SensorSnapshot } from '@/types/system';

interface SensorsPanelProps {
  sensors: SensorSnapshot[];
}

export function SensorsPanel({ sensors }: SensorsPanelProps): ReactElement {
  return (
    <Panel title="Temperatures">
      {sensors.length > 0 ? (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-x-5 gap-y-1.5">
          {sensors.map((sensor, index) => {
            const reading = readSensor(sensor);
            return (
              <li
                key={`${sensor.name}-${index}`}
                title={`Warning at ${formatTemperature(reading.warningAt)}, critical at ${formatTemperature(reading.criticalAt)}`}
              >
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="truncate text-ink-muted">{reading.name}</span>
                  <LevelValue
                    value={reading.temperature === null ? reading.raw : formatTemperature(reading.temperature)}
                    level={reading.level}
                  />
                </div>
                <Meter
                  label={`${reading.name}, share of the critical temperature`}
                  value={(reading.temperature ?? 0) / reading.criticalAt}
                  level={reading.level}
                  className="mt-0.5 h-1"
                />
              </li>
            );
          })}
        </ul>
      ) : <EmptyState message="No temperature sensors found." snapInterface="hardware-observe" />}
    </Panel>
  );
}
