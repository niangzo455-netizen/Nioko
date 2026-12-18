import { AppError } from '../errors/AppError';
import { getFirebaseReadiness } from '../firebase/config';
import type { DeliveryRecord } from '../../types';

/**
 * Service de gestion des commandes de livraison.
 * Étape 01 : aucune écriture persistante ni opération métier réelle n'est exécutée.
 */
export const ordersService = {
  getMode(): 'demo-preview' | 'connected' {
    return getFirebaseReadiness().mode;
  },

  assertPersistenceReady(): never {
    throw new AppError(
      'NOT_CONFIGURED',
      'La création et le traitement persistants des commandes seront activés à l’étape suivante après connexion Firebase.'
    );
  },

  sortByNewest(deliveries: DeliveryRecord[]): DeliveryRecord[] {
    return [...deliveries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
};
