import { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import { Card } from '@/src/components/ui/Card';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { Select } from '@/src/components/ui/Select';
import { Input } from '@/src/components/ui/Input';
import { SegmentedControl } from '@/src/components/ui/SegmentedControl';
import { PILOT_ZONES } from '@/src/config/app';
import { estimateIndicativeDeliveryFee } from '@/src/services/pricing/pricingService';
import { normalizeAppError } from '@/src/services/errors/AppError';
import { formatFcfa } from '@/src/utils/formatters';
import type { DeliveryUrgency, ParcelSize, PilotZoneId } from '@/src/types';

/**
 * Simulateur tarifaire purement indicatif côté client.
 * Aucune commande n'est créée ni sauvegardée à l'étape 01.
 */
export function MerchantTariffPreview() {
  const [fromZone, setFromZone] = useState<PilotZoneId>('camberene-2');
  const [toZone, setToZone] = useState<PilotZoneId>('yoff');
  const [size, setSize] = useState<ParcelSize>('petit');
  const [urgency, setUrgency] = useState<DeliveryUrgency>('standard');
  const [weightInput, setWeightInput] = useState('1.5');

  const zoneOptions = PILOT_ZONES.map((z) => ({ value: z.id, label: z.name }));

  const estimateState = useMemo(() => {
    const parsedWeight = Number(weightInput.replace(',', '.'));
    try {
      const result = estimateIndicativeDeliveryFee({
        fromZone,
        toZone,
        size,
        urgency,
        weightKg: parsedWeight,
      });
      return { result, error: null as string | null };
    } catch (error) {
      return { result: null, error: normalizeAppError(error).userMessage };
    }
  }, [fromZone, toZone, size, urgency, weightInput]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Estimateur tarifaire (aperçu)"
        description="Testez la logique de calcul indicative entre Cambérène 2, Yoff et les Parcelles Assainies. L’envoi réel des commandes sera activé à l’étape suivante."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Zone de retrait"
              value={fromZone}
              onChange={(e) => setFromZone(e.target.value as PilotZoneId)}
              options={zoneOptions}
            />
            <Select
              label="Zone de livraison"
              value={toZone}
              onChange={(e) => setToZone(e.target.value as PilotZoneId)}
              options={zoneOptions}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Format du colis"
              value={size}
              onChange={(e) => setSize(e.target.value as ParcelSize)}
              options={[
                { value: 'petit', label: 'Petit (jusqu’à 3 kg)' },
                { value: 'moyen', label: 'Moyen (jusqu’à 10 kg)' },
                { value: 'volumineux', label: 'Volumineux (jusqu’à 25 kg)' },
              ]}
            />
            <Input
              label="Poids estimé (kg)"
              type="number"
              step="0.5"
              min="0.1"
              max="25"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              errorText={estimateState.error ?? undefined}
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-[#222B2A]">Priorité d’expédition</p>
            <SegmentedControl
              ariaLabel="Choisir la priorité"
              value={urgency}
              onChange={setUrgency}
              options={[
                { value: 'standard', label: 'Standard' },
                { value: 'express', label: 'Express (+500 FCFA)' },
              ]}
            />
          </div>

          <div className="pt-4 border-t border-[#E2E0D8] flex items-start gap-2.5 text-xs text-[#5C6866]">
            <Info className="h-4 w-4 text-[#123C35] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Colis commerciaux uniquement (25 kg maximum). Aucune commande n’est enregistrée depuis cet aperçu de l’étape 01.
            </p>
          </div>
        </Card>

        <Card tone="forest" className="lg:col-span-5 space-y-5">
          <div>
            <p className="text-xs font-medium text-[#C6DCD7]">
              Estimation indicative
            </p>
            <p className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#B9F36B] tabular-nums mt-2">
              {estimateState.result
                ? formatFcfa(estimateState.result.totalFeeFcfa)
                : '—'}
            </p>
            {estimateState.result ? (
              <p className="text-xs text-[#D6E5E1] mt-1 tabular-nums">
                Délai indicatif : ~{estimateState.result.estimatedMinutes} min
              </p>
            ) : (
              <p className="text-xs text-[#F5D0CE] mt-1">
                Corrigez le poids indiqué pour calculer le tarif.
              </p>
            )}
          </div>

          {estimateState.result ? (
            <div className="space-y-2.5 pt-4 border-t border-white/15 text-xs">
              <div className="flex justify-between">
                <span className="text-[#C6DCD7]">Base zone retrait</span>
                <span className="tabular-nums">
                  {formatFcfa(estimateState.result.baseFeeFcfa)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#C6DCD7]">Ajustement trajet</span>
                <span className="tabular-nums">
                  {formatFcfa(estimateState.result.zoneSurchargeFcfa)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#C6DCD7]">Supplément format</span>
                <span className="tabular-nums">
                  {formatFcfa(estimateState.result.sizeSurchargeFcfa)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#C6DCD7]">Option express</span>
                <span className="tabular-nums">
                  {formatFcfa(estimateState.result.urgencySurchargeFcfa)}
                </span>
              </div>
            </div>
          ) : null}

          <p className="text-xs text-[#C6DCD7] pt-2 border-t border-white/15 leading-relaxed">
            Formulaire de commande réel et paiement seront connectés après validation de cette étape.
          </p>
        </Card>
      </div>
    </div>
  );
}
