import { useMemo, useState } from 'react';
import { Package, Search } from 'lucide-react';
import { Card } from '@/src/components/ui/Card';
import { Input } from '@/src/components/ui/Input';
import { SegmentedControl } from '@/src/components/ui/SegmentedControl';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { EmptyState } from '@/src/components/ui/EmptyState';
import { DeliveryListRow } from '@/src/modules/deliveries/DeliveryListRow';
import { filterDeliveries } from '@/src/modules/deliveries/filters';
import type { DeliveryRecord, DeliveryStatus } from '@/src/types';

interface MerchantDeliveriesViewProps {
  deliveries: DeliveryRecord[];
  onSelectDelivery: (delivery: DeliveryRecord) => void;
}

export function MerchantDeliveriesView({
  deliveries,
  onSelectDelivery,
}: MerchantDeliveriesViewProps) {
  const [status, setStatus] = useState<DeliveryStatus | 'toutes'>('toutes');
  const [query, setQuery] = useState('');

  const filtered = useMemo(
    () => filterDeliveries(deliveries, { status, zone: 'toutes', query }),
    [deliveries, status, query]
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Livraisons de colis"
        description="Filtrage rapide par statut ou recherche par référence, quartier ou destinataire."
      />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <SegmentedControl
          ariaLabel="Filtrer les livraisons par statut"
          value={status}
          onChange={setStatus}
          options={[
            { value: 'toutes', label: 'Toutes', count: deliveries.length },
            {
              value: 'en-attente',
              label: 'En attente',
              count: deliveries.filter((d) => d.status === 'en-attente').length,
            },
            {
              value: 'en-cours',
              label: 'En livraison',
              count: deliveries.filter((d) => d.status === 'en-cours').length,
            },
            {
              value: 'livree',
              label: 'Livrées',
              count: deliveries.filter((d) => d.status === 'livree').length,
            },
          ]}
        />

        <div className="w-full md:w-72">
          <Input
            aria-label="Rechercher une livraison"
            placeholder="Référence, quartier, client..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            leadingIcon={<Search className="h-4 w-4" />}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Package className="h-5 w-5" />}
          title="Aucune course ne correspond"
          description="Modifiez le statut sélectionné ou effacez la recherche pour afficher l’échantillon de démonstration."
          actionLabel="Réinitialiser les filtres"
          onAction={() => {
            setStatus('toutes');
            setQuery('');
          }}
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="divide-y divide-[#E2E0D8]">
            {filtered.map((delivery) => (
              <DeliveryListRow
                key={delivery.id}
                delivery={delivery}
                onSelect={onSelectDelivery}
              />
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
