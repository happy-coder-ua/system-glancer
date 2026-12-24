import type { ReactElement } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { Panel } from '@/components/atoms/Panel';
import { CopyButton } from '@/components/molecules/CopyButton';
import { EmptyState } from '@/components/molecules/EmptyState';
import { useI18n } from '@/i18n/I18nProvider';
import type { NetworkSnapshot } from '@/types/system';

interface InterfacesPanelProps {
  networks: NetworkSnapshot[];
}

export function InterfacesPanel({ networks }: InterfacesPanelProps): ReactElement {
  const { t, format } = useI18n();

  return (
    <Panel title={t.interfaces.title}>
      {networks.length > 0 ? (
        <ul className="divide-y divide-line">
          {networks.map((network) => {
            const [primaryAddress, ...otherAddresses] = network.addresses;
            const routing = [
              network.subnetMasks.length > 0 ? `${t.interfaces.mask} ${network.subnetMasks.join(', ')}` : null,
              network.gateways.length > 0 ? `${t.interfaces.gateway} ${network.gateways.join(', ')}` : null,
            ].filter(Boolean).join(' · ');

            return (
              <li key={network.name} className="py-1.5 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-x-2.5 text-xs text-ink-muted">
                  <span className="text-[13px] font-medium text-ink">{network.name}</span>
                  {primaryAddress ? <CopyButton text={primaryAddress} /> : null}
                  <span className="ml-auto flex gap-2.5 tabular-nums">
                    <span className="inline-flex items-center gap-0.5">
                      <Icon name="down" className="size-3 text-download" />
                      <span className="sr-only">{t.network.download}</span>
                      {format.ratePerSecond(network.rxBytesPerSecond)}
                    </span>
                    <span className="inline-flex items-center gap-0.5">
                      <Icon name="up" className="size-3 text-upload" />
                      <span className="sr-only">{t.network.upload}</span>
                      {format.ratePerSecond(network.txBytesPerSecond)}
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
      ) : <EmptyState message={t.interfaces.empty} snapInterface="network-observe" />}
    </Panel>
  );
}
