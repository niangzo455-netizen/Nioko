import { Lock, ShieldCheck, Store, Bike } from 'lucide-react';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { getFirebaseReadiness } from '@/src/services/firebase/config';
import type { SelfAssignableRole, WorkspaceId } from '@/src/types';

interface AuthPreviewProps {
  onEnterWorkspace: (workspace: WorkspaceId) => void;
  selectedOnboardingRole?: SelfAssignableRole;
}

/**
 * Aperçu du module d'authentification Firebase Authentication / Cloud Firestore.
 * Sécurité : aucun rôle administrateur n'est sélectionnable ou attribuable par l'utilisateur.
 */
export function AuthPreview({ onEnterWorkspace }: AuthPreviewProps) {
  const readiness = getFirebaseReadiness();

  return (
    <Card tone="ivory" padding="md" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[#123C35]">
            Authentification &amp; contrôle d’accès
          </h3>
          <p className="text-xs text-[#5C6866] mt-0.5">
            {readiness.configured
              ? readiness.emulators
                ? 'Firebase Emulator Suite actif (Auth + Firestore locaux).'
                : 'Firebase Authentication et Cloud Firestore connectés.'
              : 'Firebase Auth en attente de configuration.'}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#123C35] whitespace-nowrap">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Accès sécurisé par rôle</span>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-[14px] bg-white border border-[#E2E0D8] p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[#123C35] font-medium text-sm">
              <Store className="h-4 w-4" aria-hidden="true" />
              <span>Compte commerçant</span>
            </div>
            <p className="text-xs text-[#5C6866] mt-1 leading-relaxed">
              Inscription ouverte aux boutiques et vendeurs indépendants à Dakar.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onEnterWorkspace('merchant')}
          >
            Aperçu commerçant
          </Button>
        </div>

        <div className="rounded-[14px] bg-white border border-[#E2E0D8] p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[#123C35] font-medium text-sm">
              <Bike className="h-4 w-4" aria-hidden="true" />
              <span>Compte conducteur</span>
            </div>
            <p className="text-xs text-[#5C6866] mt-1 leading-relaxed">
              Inscription soumise à vérification du véhicule et des documents.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onEnterWorkspace('courier')}
          >
            Aperçu conducteur
          </Button>
        </div>

        <div className="rounded-[14px] bg-[#123C35] text-white p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[#B9F36B] font-medium text-sm">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Accès administrateur</span>
            </div>
            <p className="text-xs text-[#D6E5E1] mt-1 leading-relaxed">
              Provisionné côté serveur uniquement. Non attribuable depuis l’inscription publique.
            </p>
          </div>
          <Button
            variant="lime"
            size="sm"
            onClick={() => onEnterWorkspace('admin')}
          >
            Aperçu maquette admin
          </Button>
        </div>
      </div>
    </Card>
  );
}
