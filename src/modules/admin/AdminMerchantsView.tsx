import { Card } from '@/src/components/ui/Card';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { Avatar } from '@/src/components/ui/Avatar';
import { StatusText } from '@/src/components/ui/StatusText';
import { PILOT_ZONE_MAP } from '@/src/config/app';
import { formatFcfa, formatSenegalPhone } from '@/src/utils/formatters';
import type { MerchantProfile } from '@/src/types';

interface AdminMerchantsViewProps {
  merchants: MerchantProfile[];
}

export function AdminMerchantsView({ merchants }: AdminMerchantsViewProps) {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Commerçants partenaires"
        description="Répertoire de démonstration des boutiques rattachées à Cambérène 2, Yoff et Parcelles Assainies."
      />

      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#E2E0D8] bg-[#FAF9F6] text-xs font-medium text-[#5C6866]">
                <th className="py-3 px-5">Boutique</th>
                <th className="py-3 px-4">Secteur</th>
                <th className="py-3 px-4">Zone</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4 text-right">Courses</th>
                <th className="py-3 px-5 text-right">Volume (démo)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E0D8] text-sm">
              {merchants.map((merchant) => (
                <tr key={merchant.id} className="hover:bg-[#FAF9F6] transition-colors">
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={merchant.avatarUrl}
                        alt={merchant.ownerName}
                        initials={merchant.initials}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-[#123C35] truncate">
                          {merchant.businessName}
                        </p>
                        <p className="text-xs text-[#5C6866] truncate">
                          {merchant.ownerName}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#5C6866]">
                    {merchant.category}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#222B2A]">
                    {PILOT_ZONE_MAP[merchant.zoneId].name}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#5C6866] tabular-nums whitespace-nowrap">
                    {formatSenegalPhone(merchant.phone)}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusText
                      label={merchant.status === 'actif' ? 'Actif' : 'En vérification'}
                      tone={merchant.status === 'actif' ? 'success' : 'warning'}
                    />
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums text-[#222B2A]">
                    {merchant.deliveriesCountDemo}
                  </td>
                  <td className="py-3.5 px-5 text-right font-semibold text-[#123C35] tabular-nums whitespace-nowrap">
                    {formatFcfa(merchant.monthlyVolumeFcfaDemo)}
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
