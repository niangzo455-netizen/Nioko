import { Card } from '@/src/components/ui/Card';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { INDICATIVE_PRICING_MATRIX, PILOT_ZONE_MAP } from '@/src/config/app';
import { formatFcfa } from '@/src/utils/formatters';

export function AdminPricingView() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Grille tarifaire indicative"
        description="Structure tarifaire de référence en FCFA (lecture seule à l’étape 01). L’édition sécurisée côté serveur viendra à l’étape métier."
      />

      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-[#E2E0D8] bg-[#FAF9F6] text-xs font-medium text-[#5C6866]">
                <th className="py-3 px-5">Zone retrait</th>
                <th className="py-3 px-4">Zone livraison</th>
                <th className="py-3 px-4 text-right">Tarif standard</th>
                <th className="py-3 px-4 text-right">Option express</th>
                <th className="py-3 px-4 text-right">Délai estimé</th>
                <th className="py-3 px-5 text-right">Commission</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E0D8] text-sm">
              {INDICATIVE_PRICING_MATRIX.map((rule) => (
                <tr key={rule.id} className="hover:bg-[#FAF9F6] transition-colors">
                  <td className="py-3.5 px-5 font-medium text-[#222B2A]">
                    {PILOT_ZONE_MAP[rule.fromZone].name}
                  </td>
                  <td className="py-3.5 px-4 text-[#222B2A]">
                    {PILOT_ZONE_MAP[rule.toZone].name}
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold text-[#123C35] tabular-nums">
                    {formatFcfa(rule.standardFeeFcfa)}
                  </td>
                  <td className="py-3.5 px-4 text-right text-[#5C6866] tabular-nums">
                    +{formatFcfa(rule.expressSurchargeFcfa)}
                  </td>
                  <td className="py-3.5 px-4 text-right text-[#5C6866] tabular-nums">
                    ~{rule.estimatedMinutes} min
                  </td>
                  <td className="py-3.5 px-5 text-right text-[#222B2A] tabular-nums">
                    {rule.commissionRatePercent} %
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
