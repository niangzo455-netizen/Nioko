import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Database } from 'lucide-react';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { INDICATIVE_PRICING_MATRIX, PILOT_ZONE_MAP } from '@/src/config/app';
import { useAuth } from '@/src/modules/auth/AuthContext';
import {
  listAllPricingRulesForAdmin,
  publishDefaultPilotPricingRules,
} from '@/src/services/firebase/deliveryService';
import { getFriendlyFirestoreMessage } from '@/src/services/firebase/firestoreService';
import { formatFcfa } from '@/src/utils/formatters';
import type { PublishedPricingRuleDocument } from '@/src/types/delivery';

export function AdminPricingView() {
  const { firebaseUser, isAdmin } = useAuth();
  const [liveRules, setLiveRules] = useState<PublishedPricingRuleDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadLiveRules = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const items = await listAllPricingRulesForAdmin();
      setLiveRules(items);
    } catch (err) {
      setError(getFriendlyFirestoreMessage(err));
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadLiveRules();
  }, [loadLiveRules]);

  const handlePublishDefaults = async () => {
    if (!firebaseUser || !isAdmin) return;
    setPublishing(true);
    setError(null);
    setMessage(null);
    try {
      const count = await publishDefaultPilotPricingRules(firebaseUser.uid);
      setMessage(
        count > 0
          ? `${count} règle(s) tarifaire(s) publiée(s) dans Firestore.`
          : 'Toutes les règles pilotes existent déjà dans Firestore.'
      );
      await loadLiveRules();
    } catch (err) {
      setError(getFriendlyFirestoreMessage(err));
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Grille tarifaire"
        description="Grille de référence indicative et publication sécurisée des règles Firestore utilisées pour les demandes réelles."
      />

      {isAdmin ? (
        <Card padding="md" className="space-y-3 border-[#123C35]/20 bg-[#F5F9F4]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1">
              <p className="flex items-center gap-2 text-sm font-semibold text-[#123C35]">
                <Database className="h-4 w-4" aria-hidden="true" />
                Grille publiée Firestore (<span className="font-mono">/pricingRules</span>)
              </p>
              <p className="text-xs text-[#5C6866]">
                {loading
                  ? 'Vérification des règles publiées...'
                  : `${liveRules.filter((r) => r.active).length} règle(s) active(s) sur ${liveRules.length} enregistrée(s).`}
              </p>
            </div>
            <Button
              size="sm"
              disabled={publishing || loading}
              onClick={() => void handlePublishDefaults()}
            >
              {publishing ? 'Publication...' : 'Publier la grille pilote (9 trajets)'}
            </Button>
          </div>
          {message ? (
            <p className="flex items-center gap-2 text-xs text-[#16794F]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{message}</span>
            </p>
          ) : null}
          {error ? (
            <p className="flex items-center gap-2 text-xs text-[#B4322B]">
              <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{error}</span>
            </p>
          ) : null}
        </Card>
      ) : null}

      <Card padding="none" className="overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E0D8]">
          <h2 className="text-sm font-semibold text-[#123C35]">
            Référence indicative Dakar Nord (FCFA)
          </h2>
        </div>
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
