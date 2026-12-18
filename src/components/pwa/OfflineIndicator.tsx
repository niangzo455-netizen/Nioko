import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from './useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 rounded-[12px] bg-[#222B2A] text-white px-4 py-2 text-xs font-medium border border-white/15"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#B9F36B]" aria-hidden="true" />
      <span>Hors connexion — mode aperçu local actif</span>
    </div>
  );
}
