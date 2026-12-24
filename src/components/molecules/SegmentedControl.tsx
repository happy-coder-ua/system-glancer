import type { ReactElement } from 'react';
import { Icon } from '@/components/atoms/Icon';
import type { IconName } from '@/components/atoms/Icon';

export interface SegmentedOption<Value extends string | number> {
  value: Value;
  label: string;
  title?: string;
  /** Shown instead of the label, which stays available as a tooltip. */
  icon?: IconName;
}

interface SegmentedControlProps<Value extends string | number> {
  legend: string;
  name: string;
  options: ReadonlyArray<SegmentedOption<Value>>;
  value: Value;
  onChange: (value: Value) => void;
}

export function SegmentedControl<Value extends string | number>({
  legend,
  name,
  options,
  value,
  onChange,
}: SegmentedControlProps<Value>): ReactElement {
  return (
    <fieldset className="flex h-8 items-center rounded-lg border border-line bg-panel p-0.5">
      <legend className="sr-only">{legend}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          title={option.title ?? (option.icon ? option.label : undefined)}
          className="relative flex h-full min-w-8 cursor-pointer items-center justify-center rounded-md px-2 text-xs text-ink-muted tabular-nums hover:text-ink has-checked:bg-raised has-checked:font-semibold has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-memory"
        >
          <input
            type="radio"
            name={name}
            className="sr-only"
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          {option.icon ? <Icon name={option.icon} /> : null}
          <span className={option.icon ? 'sr-only' : undefined}>{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
