import type { AppNotificationItem } from '../../types';

export function createUiNotification(
  title: string,
  description: string,
  tone: AppNotificationItem['tone'] = 'info'
): AppNotificationItem {
  return {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    description,
    tone,
    createdAt: new Date().toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
}
