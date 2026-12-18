import { Info } from 'lucide-react';

interface DemoBannerProps {
  compact?: boolean;
}

export function DemoBanner({ compact = false }: DemoBannerProps) {
  if (compact) {
    return (
      <div className="rounded-[12px] bg-[#EAE8E0]/80 border border-[#DFDDD4] px-3.5 py-2 text-xs text-[#222B2A] flex items-center gap-2">
        <Info className="h-3.5 w-3.5 shrink-0 text-[#123C35]" aria-hidden="true" />
        <span>
          <strong className="font-medium text-[#123C35]">Données de démonstration</strong>
          {' · '}Maquette d’interface non persistante.
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-[14px] bg-[#EAE8E0]/80 border border-[#DFDDD4] px-4 py-2.5 text-xs text-[#222B2A] flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <Info className="h-3.5 w-3.5 shrink-0 text-[#123C35]" aria-hidden="true" />
        <span>
          <strong className="font-semibold text-[#123C35]">Aperçu de démonstration</strong>
          {' · '}Les chiffres, commandes et profils affichés sont fictifs. Aucun paiement ni opération métier persistante n’est exécuté à cette étape.
        </span>
      </div>
    </div>
  );
}
