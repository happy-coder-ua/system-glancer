import type { ReactElement } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { Panel } from '@/components/atoms/Panel';
import { CopyButton } from '@/components/molecules/CopyButton';
import { EmptyState } from '@/components/molecules/EmptyState';
import { formatRatePerSecond } from '@/services/format';
import type { NetworkSnapshot } from '@/types/system';

interface InterfacesPanelProps {
  networks: NetworkSnapshot[];
}

export function InterfacesPanel({ networks }: InterfacesPanelProps): ReactElement {
  return (
    <Panel title="Interfaces">
      {networks.length > 0 ? (
        <ul className="divide-y divide-line">
          {networks.map((network) => {
            const [primaryAddress, ...otherAddresses] = network.addresses;
            const routing = [
              network.subnetMasks.length > 0 ? `Mask ${network.subnetMasks.join(', ')}` : null,
              network.gateways.length > 0 ? `Gateway ${network.gateways.join(', ')}` : null,
            ].filter(Boolean).join(' · ');

            return (
              <li key={network.name} className="py-1.5 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-x-2.5 text-xs text-ink-muted">
                  <span className="text-[13px] font-medium text-ink">{network.name}</span>
                  {primaryAddress ? <CopyButton text={primaryAddress} /> : null}
                  <span className="ml-auto flex gap-2.5 tabular-nums">
                    <span className="inline-flex items-center gap-0.5">
                      <Icon name="down" className="size-3 text-download" />
                      <span className="sr-only">Download</span>
                      {formatRatePerSecond(network.rxBytesPerSecond)}
                    </span>
                    <span className="inline-flex items-center gap-0.5">
                      <Icon name="up" className="size-3 text-upload" />
                      <span className="sr-only">Upload</span>
                      {formatRatePerSecond(network.txBytesPerSecond)}
                    </span>
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-2 text-xs text-ink-muted">
                  {otherAddresses.map((address) => <CopyButton key={address} text={address} />)}
                  {routing ? <span className="truncate text-ink-dim" title={routing}>{routing}</span> : null}
                </div>
              </li>
            );
          })}
        </ul>
      ) : <EmptyState message="No network interfaces found." snapInterface="network-observe" />}
    </Panel>
  );
}
