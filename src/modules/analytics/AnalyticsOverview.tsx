import { Card } from '@/src/components/ui/Card';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { StatBlock } from '@/src/components/ui/StatBlock';
import { DEMO_WEEKLY_VOLUME } from '@/src/data/demoData';
import { PILOT_ZONES } from '@/src/config/app';
import { formatFcfa } from '@/src/utils/formatters';

export function AnalyticsOverview() {
  const maxDeliveries = Math.max(...DEMO_WEEKLY_VOLUME.map((d) => d.deliveries));
  const totalDeliveries = DEMO_WEEKLY_VOLUME.reduce((s, d) => s + d.deliveries, 0);
  const totalAmount = DEMO_WEEKLY_VOLUME.reduce((s, d) => s + d.amountFcfa, 0);
  const averageBasket = Math.round(totalAmount / totalDeliveries);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Analytique pilote"
        description="Indicateurs synthétiques de démonstration pour la zone Cambérène 2, Yoff et Parcelles Assainies."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatBlock
          label="Colis livrés (7 jours démo)"
          value={String(totalDeliveries)}
          context="Livraisons commerciales uniquement"
          tone="forest"
        />
        <StatBlock
          label="Volume frais (7 jours démo)"
          value={formatFcfa(totalAmount)}
          context="Chiffre d’affaires brut courses"
        />
        <StatBlock
          label="Panier moyen livraison"
          value={formatFcfa(averageBasket)}
          context="Base Dakar Nord"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 space-y-5">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#123C35]">
                Cadence hebdomadaire (démo)
              </h3>
              <p className="text-xs text-[#5C6866] mt-0.5">
                Nombre de colis traités par jour
              </p>
            </div>
            <span className="text-xs font-medium text-[#5C6866] tabular-nums">
              Pic : {maxDeliveries} colis (sam.)
            </span>
          </div>

          <div
            className="h-52 flex items-end justify-between gap-2.5 sm:gap-4 pt-4 border-b border-[#E2E0D8]"
            role="img"
            aria-label="Graphique à barres des livraisons hebdomadaires de démonstration"
          >
            {DEMO_WEEKLY_VOLUME.map((entry) => {
              const heightPct = Math.round((entry.deliveries / maxDeliveries) * 100);
              const isPeak = entry.deliveries === maxDeliveries;
              return (
                <div
                  key={entry.day}
                  className="flex-1 h-full flex flex-col items-center justify-end gap-2"
                >
                  <span className="text-[11px] font-medium text-[#123C35] tabular-nums">
                    {entry.deliveries}
                  </span>
                  <div
                    className={`w-full max-w-[44px] rounded-t-[10px] transition-all duration-300 ${
                      isPeak ? 'bg-[#B9F36B]' : 'bg-[#123C35]'
                    }`}
                    style={{ height: `${Math.max(12, heightPct)}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between gap-2.5 sm:gap-4 -mt-3">
            {DEMO_WEEKLY_VOLUME.map((entry) => (
              <span
                key={entry.day}
                className="flex-1 text-center text-xs text-[#5C6866]"
              >
                {entry.day}
              </span>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-[#123C35]">
              Répartition par zone pilote
            </h3>
            <p className="text-xs text-[#5C6866] mt-0.5">
              Commerçants et conducteurs sur la maquette
            </p>
          </div>

          <div className="space-y-4">
            {PILOT_ZONES.map((zone) => {
              const totalMerchants = PILOT_ZONES.reduce(
                (acc, z) => acc + z.activeMerchantsDemo,
                0
              );
              const pct = Math.round((zone.activeMerchantsDemo / totalMerchants) * 100);
              return (
                <div key={zone.id} className="space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-[#222B2A]">
                      {zone.name}
                    </span>
                    <span className="text-xs text-[#5C6866] tabular-nums">
                      {zone.activeMerchantsDemo} boutiques · {zone.activeCouriersDemo} motos
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#EAE8E0] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#123C35]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
