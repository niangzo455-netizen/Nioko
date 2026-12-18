import { Card } from '@/src/components/ui/Card';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { Avatar } from '@/src/components/ui/Avatar';
import { StatusText } from '@/src/components/ui/StatusText';
import { PILOT_ZONE_MAP } from '@/src/config/app';
import { formatFcfa, formatSenegalPhone } from '@/src/utils/formatters';
import type { CourierProfile } from '@/src/types';

interface AdminCouriersViewProps {
  couriers: CourierProfile[];
}

export function AdminCouriersView({ couriers }: AdminCouriersViewProps) {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Conducteurs de livraison"
        description="Suivi de disponibilité et vérification des profils moto (échantillon de démonstration)."
      />

      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#E2E0D8] bg-[#FAF9F6] text-xs font-medium text-[#5C6866]">
                <th className="py-3 px-5">Conducteur</th>
                <th className="py-3 px-4">Zone</th>
                <th className="py-3 px-4">Téléphone</th>
                <th className="py-3 px-4">Disponibilité</th>
                <th className="py-3 px-4">Vérification</th>
                <th className="py-3 px-4 text-right">Courses</th>
                <th className="py-3 px-5 text-right">Gains jour (démo)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E0D8] text-sm">
              {couriers.map((courier) => (
                <tr key={courier.id} className="hover:bg-[#FAF9F6] transition-colors">
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <Avatar
                        alt={courier.fullName}
                        initials={courier.initials}
                        size="sm"
                        tone="forest"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-[#123C35] truncate">
                          {courier.fullName}
                        </p>
                        <p className="text-xs text-[#5C6866] truncate">
                          {courier.plateMasked}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#222B2A]">
                    {PILOT_ZONE_MAP[courier.zoneId].name}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#5C6866] tabular-nums whitespace-nowrap">
                    {formatSenegalPhone(courier.phone)}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusText
                      label={
                        courier.availability === 'en-ligne'
                          ? 'En ligne'
                          : courier.availability === 'en-mission'
                            ? 'En mission'
                            : 'Hors ligne'
                      }
                      tone={
                        courier.availability === 'en-ligne'
                          ? 'success'
                          : courier.availability === 'en-mission'
                            ? 'info'
                            : 'neutral'
                      }
                    />
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusText
                      label={
                        courier.verificationStatus === 'verifie'
                          ? 'Vérifié'
                          : 'En revue'
                      }
                      tone={
                        courier.verificationStatus === 'verifie'
                          ? 'success'
                          : 'warning'
                      }
                    />
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums text-[#222B2A]">
                    {courier.completedDeliveriesDemo}
                  </td>
                  <td className="py-3.5 px-5 text-right font-semibold text-[#123C35] tabular-nums whitespace-nowrap">
                    {formatFcfa(courier.todayEarningsFcfaDemo)}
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
