import type { DeliveryFilterState, DeliveryRecord } from '../../types';

export interface DeliveryKpiSummary {
  total: number;
  active: number;
  pending: number;
  completed: number;
  totalFeesFcfa: number;
  totalCourierEarningsFcfa: number;
}

export function filterDeliveries(
  deliveries: DeliveryRecord[],
  filters: DeliveryFilterState
): DeliveryRecord[] {
  const query = filters.query.trim().toLowerCase();

  return deliveries.filter((delivery) => {
    if (filters.status !== 'toutes' && delivery.status !== filters.status) {
      return false;
    }

    if (
      filters.zone !== 'toutes' &&
      delivery.pickup.zoneId !== filters.zone &&
      delivery.dropoff.zoneId !== filters.zone
    ) {
      return false;
    }

    if (query.length > 0) {
      const haystack = [
        delivery.reference,
        delivery.merchantName,
        delivery.courierName ?? '',
        delivery.pickup.neighborhood,
        delivery.dropoff.neighborhood,
        delivery.dropoff.contactName,
        delivery.parcel.description,
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });
}

export function summarizeDeliveries(deliveries: DeliveryRecord[]): DeliveryKpiSummary {
  return deliveries.reduce<DeliveryKpiSummary>(
    (acc, item) => {
      acc.total += 1;
      if (item.status === 'en-attente') {
        acc.pending += 1;
      } else if (
        item.status === 'assignee' ||
        item.status === 'collectee' ||
        item.status === 'en-cours'
      ) {
        acc.active += 1;
      } else if (item.status === 'livree') {
        acc.completed += 1;
      }

      if (item.status !== 'annulee') {
        acc.totalFeesFcfa += item.deliveryFeeFcfa;
        acc.totalCourierEarningsFcfa += item.courierEarningFcfa;
      }
      return acc;
    },
    {
      total: 0,
      active: 0,
      pending: 0,
      completed: 0,
      totalFeesFcfa: 0,
      totalCourierEarningsFcfa: 0,
    }
  );
}
