import { Card } from '@/src/components/ui/Card';
import { StatBlock } from '@/src/components/ui/StatBlock';
import { StatusText } from '@/src/components/ui/StatusText';
import {
  formatFcfa,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
} from '@/src/utils/formatters';
import type { SettlementRecord } from '@/src/types';

interface PaymentsOverviewProps {
  settlements: SettlementRecord[];
  roleFilter?: 'all' | 'merchant' | 'courier';
  title?: string;
  description?: string;
}

export function PaymentsOverview({
  settlements,
  roleFilter = 'all',
  title = 'Suivi des paiements (aperçu)',
  description = 'Maquette des flux Wave, Orange Money et espèces. Aucune transaction réelle n’est exécutée à cette étape.',
}: PaymentsOverviewProps) {
  const rows =
    roleFilter === 'all'
      ? settlements
      : settlements.filter((item) => item.partyRole === roleFilter);

  const settledTotal = rows
    .filter((item) => item.status !== 'en-attente')
    .reduce((sum, item) => sum + item.amountFcfa, 0);
  const pendingTotal = rows
    .filter((item) => item.status === 'en-attente')
    .reduce((sum, item) => sum + item.amountFcfa, 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#123C35]">
          {title}
        </h2>
        <p className="text-sm text-[#5C6866] mt-1">{description}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatBlock
          label="Volume réglé (démo)"
          value={formatFcfa(settledTotal)}
          context="Wave, Orange Money & espèces"
          tone="forest"
        />
        <StatBlock
          label="En attente (démo)"
          value={formatFcfa(pendingTotal)}
          context="Reversements prévus sous 24 h"
        />
        <StatBlock
          label="Opérations listées"
          value={String(rows.length)}
          context="Échantillon illustratif"
        />
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E0D8]">
          <h3 className="text-sm font-semibold text-[#123C35]">
            Journal de démonstration
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[560px]">
            <thead>
              <tr className="border-b border-[#E2E0D8] bg-[#FAF9F6] text-xs font-medium text-[#5C6866]">
                <th className="py-3 px-5">Référence</th>
                <th className="py-3 px-4">Bénéficiaire / compte</th>
                <th className="py-3 px-4">Canal</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-5 text-right">Montant</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E0D8] text-sm">
              {rows.map((item) => (
                <tr key={item.id} className="hover:bg-[#FAF9F6] transition-colors">
                  <td className="py-3.5 px-5 font-mono text-xs font-semibold text-[#123C35] tabular-nums">
                    {item.reference}
                  </td>
                  <td className="py-3.5 px-4 text-[#222B2A] font-medium">
                    {item.partyName}
                  </td>
                  <td className="py-3.5 px-4 text-[#5C6866] text-xs">
                    {getPaymentMethodLabel(item.method)}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusText
                      label={getPaymentStatusLabel(item.status)}
                      tone={
                        item.status === 'en-attente'
                          ? 'warning'
                          : 'success'
                      }
                    />
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#5C6866] whitespace-nowrap">
                    {item.dateLabel}
                  </td>
                  <td className="py-3.5 px-5 text-right font-semibold text-[#123C35] tabular-nums whitespace-nowrap">
                    {formatFcfa(item.amountFcfa)}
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
