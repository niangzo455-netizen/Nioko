import { ChevronRight } from 'lucide-react';
import { StatusText } from '@/src/components/ui/StatusText';
import {
  formatFcfa,
  getDeliveryStatusLabel,
  getDeliveryStatusTone,
  getParcelCategoryLabel,
  getUrgencyLabel,
} from '@/src/utils/formatters';
import type { DeliveryRecord } from '@/src/types';

interface DeliveryListRowProps {
  delivery: DeliveryRecord;
  onSelect: (delivery: DeliveryRecord) => void;
  showMerchant?: boolean;
  amountMode?: 'fee' | 'courier';
}

export function DeliveryListRow({
  delivery,
  onSelect,
  showMerchant = false,
  amountMode = 'fee',
}: DeliveryListRowProps) {
  const amount =
    amountMode === 'courier'
      ? delivery.courierEarningFcfa
      : delivery.deliveryFeeFcfa;

  return (
    <button
      type="button"
      onClick={() => onSelect(delivery)}
      className="w-full text-left px-4 sm:px-5 py-4 hover:bg-[#FAF9F6] transition-colors flex items-center justify-between gap-4 cursor-pointer"
    >
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
          <span className="font-mono text-xs font-semibold text-[#123C35] tabular-nums">
            {delivery.reference}
          </span>
          <span aria-hidden="true" className="text-[#CFCBC0]">·</span>
          <StatusText
            label={getDeliveryStatusLabel(delivery.status)}
            tone={getDeliveryStatusTone(delivery.status)}
          />
          {delivery.urgency === 'express' ? (
            <>
              <span aria-hidden="true" className="text-[#CFCBC0]">·</span>
              <span className="text-xs font-medium text-[#123C35]">
                {getUrgencyLabel(delivery.urgency)}
              </span>
            </>
          ) : null}
        </div>

        <p className="text-sm font-medium text-[#222B2A] truncate">
          {delivery.pickup.neighborhood} → {delivery.dropoff.neighborhood}
        </p>

        <p className="text-xs text-[#5C6866] truncate">
          {showMerchant ? `${delivery.merchantName} · ` : ''}
          {getParcelCategoryLabel(delivery.parcel.category)}
          {' · '}
          {delivery.parcel.weightKg} kg
          {delivery.courierName ? ` · ${delivery.courierName}` : ' · En attente de conducteur'}
        </p>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="text-right">
          <p className="text-sm font-semibold text-[#123C35] tabular-nums">
            {formatFcfa(amount)}
          </p>
          <p className="text-xs text-[#5C6866] tabular-nums">
            {delivery.distanceKm.toFixed(1)} km · ~{delivery.estimatedMinutes} min
          </p>
        </div>
        <ChevronRight className="h-4 w-4 text-[#8B9593] shrink-0" aria-hidden="true" />
      </div>
    </button>
  );
}
