import { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from './usePWAInstall';
import { Button } from '../ui/Button';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          void install();
        }}
        aria-label="Installer l’application NIOKO"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{compact ? 'Installer' : 'Installer l’app'}</span>
      </Button>
    );
  }

  if (isIOS) {
    return (
      <>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Installer NIOKO sur iPhone ou iPad"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{compact ? 'Installer' : 'Installer sur iOS'}</span>
        </Button>

        {showIOSGuide ? (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#123C35]/40 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Installer NIOKO sur iPhone ou iPad"
          >
            <div className="w-full max-w-sm rounded-[20px] bg-white border border-[#E2E0D8] p-6">
              <h3 className="text-base font-semibold text-[#123C35]">
                Installer NIOKO sur iPhone
              </h3>
              <ol className="mt-3 space-y-2 text-sm text-[#5C6866] leading-relaxed list-decimal list-inside">
                <li>Appuyez sur le bouton Partager dans Safari.</li>
                <li>Sélectionnez Sur l’écran d’accueil.</li>
                <li>Validez en appuyant sur Ajouter.</li>
              </ol>
              <Button
                variant="primary"
                fullWidth
                className="mt-5"
                onClick={() => setShowIOSGuide(false)}
              >
                Fermer
              </Button>
            </div>
          </div>
        ) : null}
      </>
    );
  }

  return null;
}
