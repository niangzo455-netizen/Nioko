import type {
  DeliveryStatus,
  DeliveryUrgency,
  ParcelCategory,
  ParcelSize,
  PaymentMethod,
  PaymentStatus,
} from '../types';

export function formatFcfa(amount: number): string {
  const safeValue = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  })
    .format(safeValue)
    .replace(/\u202f/g, ' ')
    .replace(/\u00a0/g, ' ');
  return `${formatted} FCFA`;
}

export function formatSenegalPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  const local = digits.startsWith('221') ? digits.slice(3) : digits;
  if (local.length !== 9) {
    return raw.trim();
  }
  return `+221 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} ${local.slice(7, 9)}`;
}

export function maskReference(reference: string): string {
  const clean = reference.trim();
  if (clean.length <= 4) return clean;
  return `${clean.slice(0, 3)}•••${clean.slice(-3)}`;
}

export function getDeliveryStatusLabel(status: DeliveryStatus): string {
  const labels: Record<DeliveryStatus, string> = {
    'en-attente': 'En attente',
    assignee: 'Assignée',
    collectee: 'Collectée',
    'en-cours': 'En livraison',
    livree: 'Livrée',
    annulee: 'Annulée',
  };
  return labels[status];
}

export function getDeliveryStatusTone(
  status: DeliveryStatus
): 'neutral' | 'info' | 'warning' | 'success' | 'danger' {
  const tones: Record<DeliveryStatus, 'neutral' | 'info' | 'warning' | 'success' | 'danger'> = {
    'en-attente': 'warning',
    assignee: 'info',
    collectee: 'info',
    'en-cours': 'info',
    livree: 'success',
    annulee: 'danger',
  };
  return tones[status];
}

export function getParcelCategoryLabel(category: ParcelCategory): string {
  const labels: Record<ParcelCategory, string> = {
    'pret-a-porter': 'Prêt-à-porter',
    cosmetiques: 'Cosmétiques',
    alimentation: 'Alimentation',
    electronique: 'Électronique',
    pharmacie: 'Pharmacie',
    documents: 'Documents',
    autre: 'Autre colis',
  };
  return labels[category];
}

export function getParcelSizeLabel(size: ParcelSize): string {
  const labels: Record<ParcelSize, string> = {
    petit: 'Petit (< 3 kg)',
    moyen: 'Moyen (3–10 kg)',
    volumineux: 'Volumineux (10–25 kg)',
  };
  return labels[size];
}

export function getUrgencyLabel(urgency: DeliveryUrgency): string {
  return urgency === 'express' ? 'Express' : 'Standard';
}

export function getPaymentMethodLabel(method: PaymentMethod): string {
  const labels: Record<PaymentMethod, string> = {
    wave: 'Wave',
    'orange-money': 'Orange Money',
    especes: 'Espèces',
  };
  return labels[method];
}

export function getPaymentStatusLabel(status: PaymentStatus): string {
  const labels: Record<PaymentStatus, string> = {
    'en-attente': 'En attente',
    encaisse: 'Encaissé',
    reverse: 'Reversé',
  };
  return labels[status];
}
