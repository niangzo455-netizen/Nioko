import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  MapPin,
  Package,
  Store,
  User,
} from 'lucide-react';
import { ModalSheet } from '@/src/components/ui/ModalSheet';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { Select } from '@/src/components/ui/Select';
import { Card } from '@/src/components/ui/Card';
import { PILOT_ZONES, PILOT_ZONE_MAP } from '@/src/config/app';
import {
  calculateDeliveryPricingFromRule,
  DELIVERY_PARCEL_NATURES,
  DELIVERY_TIME_SLOT_LABELS,
  DELIVERY_TIME_SLOT_OPTIONS,
  findPublishedPricingRule,
  MAX_PARCEL_QUANTITY,
  MIN_PARCEL_QUANTITY,
  validateDeliveryRequestInput,
} from '@/src/modules/deliveries/deliveryValidation';
import { createDeliveryRequest } from '@/src/services/firebase/deliveryService';
import { getFriendlyFirestoreMessage } from '@/src/services/firebase/firestoreService';
import { formatFcfa, formatSenegalPhone } from '@/src/utils/formatters';
import type { PilotZoneId } from '@/src/types';
import type {
  CreateDeliveryRequestInput,
  DeliveryParcelNature,
  DeliveryTimeSlot,
  PublishedPricingRuleDocument,
} from '@/src/types/delivery';
import type { MerchantProfileDocument } from '@/src/types/user';

type WizardStep = 1 | 2 | 3 | 4;

interface MerchantDeliveryRequestFlowProps {
  open: boolean;
  onClose: () => void;
  merchantUid: string;
  merchantProfile: MerchantProfileDocument;
  pricingRules: PublishedPricingRuleDocument[];
  pricingLoading: boolean;
  onCreated: (reference: string) => void;
}

const ZONE_OPTIONS = PILOT_ZONES.map((z) => ({ value: z.id, label: z.name }));
const NATURE_OPTIONS = DELIVERY_PARCEL_NATURES.map((n) => ({ value: n, label: n }));
const SLOT_OPTIONS = DELIVERY_TIME_SLOT_OPTIONS.map((s) => ({ value: s.value, label: s.label }));

export function MerchantDeliveryRequestFlow({
  open,
  onClose,
  merchantUid,
  merchantProfile,
  pricingRules,
  pricingLoading,
  onCreated,
}: MerchantDeliveryRequestFlowProps) {
  const [step, setStep] = useState<WizardStep>(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // A. Destinataire
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [dropoffZone, setDropoffZone] = useState<PilotZoneId>(merchantProfile.zone);
  const [dropoffAddress, setDropoffAddress] = useState('');
  const [dropoffInstructions, setDropoffInstructions] = useState('');

  // B. Colis
  const [nature, setNature] = useState<DeliveryParcelNature>(
    DELIVERY_PARCEL_NATURES.includes(merchantProfile.businessCategory as DeliveryParcelNature)
      ? (merchantProfile.businessCategory as DeliveryParcelNature)
      : 'Autres'
  );
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState('');

  // C. Récupération & créneau
  const [pickupZone, setPickupZone] = useState<PilotZoneId>(merchantProfile.zone);
  const [pickupAddress, setPickupAddress] = useState(merchantProfile.address);
  const [differentPickupContact, setDifferentPickupContact] = useState(false);
  const [pickupContactName, setPickupContactName] = useState(merchantProfile.ownerFullName);
  const [pickupContactPhone, setPickupContactPhone] = useState(merchantProfile.businessPhone);
  const [pickupInstructions, setPickupInstructions] = useState('');
  const [requestedDate, setRequestedDate] = useState('');
  const [timeSlot, setTimeSlot] = useState<DeliveryTimeSlot>('des-que-possible');

  useEffect(() => {
    if (!open) return;
    setStep(1);
    setSubmitError(null);
    setErrors({});
    setRecipientName('');
    setRecipientPhone('');
    setDropoffZone(merchantProfile.zone);
    setDropoffAddress('');
    setDropoffInstructions('');
    setNature(
      DELIVERY_PARCEL_NATURES.includes(merchantProfile.businessCategory as DeliveryParcelNature)
        ? (merchantProfile.businessCategory as DeliveryParcelNature)
        : 'Autres'
    );
    setDescription('');
    setQuantity(1);
    setSpecialInstructions('');
    setPickupZone(merchantProfile.zone);
    setPickupAddress(merchantProfile.address);
    setDifferentPickupContact(false);
    setPickupContactName(merchantProfile.ownerFullName);
    setPickupContactPhone(merchantProfile.businessPhone);
    setPickupInstructions('');
    setRequestedDate('');
    setTimeSlot('des-que-possible');
  }, [open, merchantProfile]);

  const effectiveContactName = differentPickupContact
    ? pickupContactName
    : merchantProfile.ownerFullName;
  const effectiveContactPhone = differentPickupContact
    ? pickupContactPhone
    : merchantProfile.businessPhone;

  const matchedRule = useMemo(
    () => findPublishedPricingRule(pricingRules, pickupZone, dropoffZone) as PublishedPricingRuleDocument | null,
    [pricingRules, pickupZone, dropoffZone]
  );

  const pricingPreview = useMemo(
    () => calculateDeliveryPricingFromRule(matchedRule, quantity),
    [matchedRule, quantity]
  );

  const buildInput = (): CreateDeliveryRequestInput => ({
    pickup: {
      zoneId: pickupZone,
      address: pickupAddress,
      contactName: effectiveContactName,
      contactPhone: effectiveContactPhone,
      instructions: pickupInstructions.trim() || null,
    },
    dropoff: {
      zoneId: dropoffZone,
      recipientName,
      recipientPhone,
      address: dropoffAddress,
      instructions: dropoffInstructions.trim() || null,
    },
    parcel: {
      nature,
      description: description.trim() || null,
      quantity,
      specialInstructions: specialInstructions.trim() || null,
    },
    schedule: {
      requestedDate: requestedDate.trim() || null,
      timeSlot,
    },
  });

  const validateCurrentStep = (targetStep: WizardStep): boolean => {
    const result = validateDeliveryRequestInput(buildInput());
    if (targetStep === 1) {
      const keys = ['recipientName', 'recipientPhone', 'dropoffZone', 'dropoffAddress', 'dropoffInstructions'];
      const stepErrors = Object.fromEntries(Object.entries(result.errors).filter(([k]) => keys.includes(k)));
      setErrors(stepErrors);
      return Object.keys(stepErrors).length === 0;
    }
    if (targetStep === 2) {
      const keys = ['parcelNature', 'parcelDescription', 'parcelQuantity', 'specialInstructions'];
      const stepErrors = Object.fromEntries(Object.entries(result.errors).filter(([k]) => keys.includes(k)));
      setErrors(stepErrors);
      return Object.keys(stepErrors).length === 0;
    }
    if (targetStep === 3) {
      const keys = [
        'pickupZone',
        'pickupAddress',
        'pickupContactName',
        'pickupContactPhone',
        'pickupInstructions',
        'requestedDate',
        'timeSlot',
      ];
      const stepErrors = Object.fromEntries(Object.entries(result.errors).filter(([k]) => keys.includes(k)));
      setErrors(stepErrors);
      return Object.keys(stepErrors).length === 0;
    }
    setErrors(result.errors);
    return result.valid;
  };

  const handleNext = () => {
    setSubmitError(null);
    if (!validateCurrentStep(step)) return;
    setStep((prev) => (prev < 4 ? ((prev + 1) as WizardStep) : prev));
  };

  const handleSubmit = async () => {
    setSubmitError(null);
    if (!validateCurrentStep(4)) {
      return;
    }
    if (!matchedRule || !pricingPreview.ok) {
      setSubmitError(
        pricingRules.length === 0
          ? 'La grille tarifaire publiée n’a pas encore été initialisée par un administrateur.'
          : 'Ce trajet n’est pas couvert par la grille tarifaire active.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const created = await createDeliveryRequest({
        merchantUid,
        merchantBusinessName: merchantProfile.businessName,
        input: buildInput(),
        rule: matchedRule,
      });
      onCreated(created.reference);
      onClose();
    } catch (error) {
      setSubmitError(getFriendlyFirestoreMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const stepMeta: Array<{ id: WizardStep; label: string; icon: typeof User }> = [
    { id: 1, label: 'Destinataire', icon: User },
    { id: 2, label: 'Colis', icon: Package },
    { id: 3, label: 'Récupération', icon: Store },
    { id: 4, label: 'Récapitulatif', icon: CheckCircle2 },
  ];

  return (
    <ModalSheet
      open={open}
      onClose={() => {
        if (!submitting) onClose();
      }}
      title="Nouvelle demande de livraison"
      subtitle="Colis et commandes commerciales uniquement · Dakar Nord"
    >
      <div className="space-y-6">
        {/* Progress header */}
        <ol className="grid grid-cols-4 gap-2" aria-label="Étapes de création">
          {stepMeta.map((item) => {
            const Icon = item.icon;
            const active = item.id === step;
            const completed = item.id < step;
            return (
              <li
                key={item.id}
                className={`rounded-xl px-2 py-2.5 text-center border transition-colors ${
                  active
                    ? 'border-[#123C35] bg-[#123C35] text-white'
                    : completed
                      ? 'border-[#B9F36B] bg-[#F2FBE4] text-[#123C35]'
                      : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#5C6866]'
                }`}
              >
                <Icon className="h-4 w-4 mx-auto mb-1" aria-hidden="true" />
                <span className="block text-[11px] font-medium truncate">{item.label}</span>
              </li>
            );
          })}
        </ol>

        {submitError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-[#C93B2B]/30 bg-[#FDF1EF] px-4 py-3 text-sm text-[#8F261A]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        ) : null}

        {/* Step 1: Recipient */}
        {step === 1 ? (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-[#123C35]">
              A. Informations sur le destinataire
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Nom du destinataire *"
                name="recipientName"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Ex. Fatou Sow"
                errorText={errors.recipientName}
              />
              <Input
                label="Numéro de téléphone *"
                name="recipientPhone"
                type="tel"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                placeholder="77 123 45 67"
                helperText="Format sénégalais (+221)"
                errorText={errors.recipientPhone}
              />
            </div>

            <Select
              label="Zone de livraison *"
              name="dropoffZone"
              value={dropoffZone}
              onChange={(e) => setDropoffZone(e.target.value as PilotZoneId)}
              options={ZONE_OPTIONS}
              helperText="Couverture pilote : Cambérène 2, Yoff et Parcelles Assainies."
            />

            <Input
              label="Adresse précise *"
              name="dropoffAddress"
              value={dropoffAddress}
              onChange={(e) => setDropoffAddress(e.target.value)}
              placeholder="Ex. Yoff Tonghor, rue 12 face pharmacie"
              errorText={errors.dropoffAddress}
            />

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="dropoffInstructions"
                className="text-xs font-medium text-[#222B2A]"
              >
                Indications complémentaires (facultatif)
              </label>
              <textarea
                id="dropoffInstructions"
                rows={2}
                value={dropoffInstructions}
                onChange={(e) => setDropoffInstructions(e.target.value)}
                placeholder="Ex. Portail bleu, appeler 5 minutes avant l’arrivée"
                className="w-full rounded-[12px] bg-white border border-[#E2E0D8] px-3.5 py-2.5 text-sm text-[#222B2A] placeholder:text-[#86918F] hover:border-[#CFCBC0] focus:border-[#123C35] focus:outline-none"
              />
              {errors.dropoffInstructions ? (
                <p className="text-xs text-[#B4322B]">{errors.dropoffInstructions}</p>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Step 2: Parcel */}
        {step === 2 ? (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-[#123C35]">
              B. Informations sur le colis
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Nature du colis *"
                name="nature"
                value={nature}
                onChange={(e) => setNature(e.target.value as DeliveryParcelNature)}
                options={NATURE_OPTIONS}
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="quantity"
                  className="text-xs font-medium text-[#222B2A]"
                >
                  Nombre de colis *
                </label>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={quantity <= MIN_PARCEL_QUANTITY}
                    onClick={() => setQuantity((q) => Math.max(MIN_PARCEL_QUANTITY, q - 1))}
                    aria-label="Réduire le nombre de colis"
                  >
                    −
                  </Button>
                  <input
                    id="quantity"
                    type="number"
                    min={MIN_PARCEL_QUANTITY}
                    max={MAX_PARCEL_QUANTITY}
                    value={quantity}
                    onChange={(e) => {
                      const parsed = Number.parseInt(e.target.value, 10);
                      if (Number.isInteger(parsed)) {
                        setQuantity(Math.min(MAX_PARCEL_QUANTITY, Math.max(MIN_PARCEL_QUANTITY, parsed)));
                      }
                    }}
                    className="w-full min-h-[44px] rounded-[12px] bg-white border border-[#E2E0D8] px-3 text-center text-sm font-semibold text-[#123C35] tabular-nums focus:border-[#123C35] focus:outline-none"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={quantity >= MAX_PARCEL_QUANTITY}
                    onClick={() => setQuantity((q) => Math.min(MAX_PARCEL_QUANTITY, q + 1))}
                    aria-label="Augmenter le nombre de colis"
                  >
                    +
                  </Button>
                </div>
                {errors.parcelQuantity ? (
                  <p className="text-xs text-[#B4322B]">{errors.parcelQuantity}</p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="parcelDescription"
                className="text-xs font-medium text-[#222B2A]"
              >
                Description facultative
              </label>
              <textarea
                id="parcelDescription"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex. 2 sachets scellés, commande #142"
                className="w-full rounded-[12px] bg-white border border-[#E2E0D8] px-3.5 py-2.5 text-sm text-[#222B2A] placeholder:text-[#86918F] hover:border-[#CFCBC0] focus:border-[#123C35] focus:outline-none"
              />
              {errors.parcelDescription ? (
                <p className="text-xs text-[#B4322B]">{errors.parcelDescription}</p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="specialInstructions"
                className="text-xs font-medium text-[#222B2A]"
              >
                Instructions particulières (facultatif)
              </label>
              <textarea
                id="specialInstructions"
                rows={2}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Ex. Colis fragile, maintenir à plat, ne pas exposer au soleil"
                className="w-full rounded-[12px] bg-white border border-[#E2E0D8] px-3.5 py-2.5 text-sm text-[#222B2A] placeholder:text-[#86918F] hover:border-[#CFCBC0] focus:border-[#123C35] focus:outline-none"
              />
              {errors.specialInstructions ? (
                <p className="text-xs text-[#B4322B]">{errors.specialInstructions}</p>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Step 3: Pickup & Schedule */}
        {step === 3 ? (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-[#123C35]">
              C. Point de récupération et créneau souhaité
            </h3>

            <Select
              label="Zone de récupération *"
              name="pickupZone"
              value={pickupZone}
              onChange={(e) => setPickupZone(e.target.value as PilotZoneId)}
              options={ZONE_OPTIONS}
            />

            <Input
              label="Adresse de récupération *"
              name="pickupAddress"
              value={pickupAddress}
              onChange={(e) => setPickupAddress(e.target.value)}
              placeholder="Adresse exacte de retrait de la commande"
              errorText={errors.pickupAddress}
            />

            <label className="flex items-start gap-2.5 rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] px-3.5 py-3 text-sm text-[#222B2A] cursor-pointer">
              <input
                type="checkbox"
                checked={differentPickupContact}
                onChange={(e) => setDifferentPickupContact(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#CFCBC0] accent-[#123C35]"
              />
              <span>Le contact sur place est différent du responsable du commerce</span>
            </label>

            {differentPickupContact ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Nom du contact récupération *"
                  name="pickupContactName"
                  value={pickupContactName}
                  onChange={(e) => setPickupContactName(e.target.value)}
                  errorText={errors.pickupContactName}
                />
                <Input
                  label="Téléphone du contact *"
                  name="pickupContactPhone"
                  type="tel"
                  value={pickupContactPhone}
                  onChange={(e) => setPickupContactPhone(e.target.value)}
                  errorText={errors.pickupContactPhone}
                />
              </div>
            ) : (
              <p className="text-xs text-[#5C6866]">
                Contact utilisé : <strong className="text-[#222B2A]">{merchantProfile.ownerFullName}</strong> ·{' '}
                {formatSenegalPhone(merchantProfile.businessPhone)}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Date souhaitée (facultatif)"
                name="requestedDate"
                type="date"
                value={requestedDate}
                onChange={(e) => setRequestedDate(e.target.value)}
                errorText={errors.requestedDate}
              />
              <Select
                label="Créneau souhaité *"
                name="timeSlot"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value as DeliveryTimeSlot)}
                options={SLOT_OPTIONS}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pickupInstructions"
                className="text-xs font-medium text-[#222B2A]"
              >
                Indications de récupération (facultatif)
              </label>
              <textarea
                id="pickupInstructions"
                rows={2}
                value={pickupInstructions}
                onChange={(e) => setPickupInstructions(e.target.value)}
                placeholder="Ex. Demander à l’accueil boutique côté rue"
                className="w-full rounded-[12px] bg-white border border-[#E2E0D8] px-3.5 py-2.5 text-sm text-[#222B2A] placeholder:text-[#86918F] hover:border-[#CFCBC0] focus:border-[#123C35] focus:outline-none"
              />
              {errors.pickupInstructions ? (
                <p className="text-xs text-[#B4322B]">{errors.pickupInstructions}</p>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Step 4: Summary & Pricing */}
        {step === 4 ? (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-[#123C35]">
              Récapitulatif avant confirmation
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <Card padding="sm" className="space-y-1.5 bg-[#FAF9F6]">
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#5C6866]">
                  <Store className="h-3.5 w-3.5" aria-hidden="true" />
                  Récupération
                </p>
                <p className="font-semibold text-[#123C35]">{PILOT_ZONE_MAP[pickupZone].name}</p>
                <p className="text-[#222B2A]">{pickupAddress}</p>
                <p className="text-xs text-[#5C6866]">
                  {effectiveContactName} · {formatSenegalPhone(effectiveContactPhone)}
                </p>
              </Card>

              <Card padding="sm" className="space-y-1.5 bg-[#FAF9F6]">
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#5C6866]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  Destinataire
                </p>
                <p className="font-semibold text-[#123C35]">{PILOT_ZONE_MAP[dropoffZone].name}</p>
                <p className="text-[#222B2A]">{dropoffAddress}</p>
                <p className="text-xs text-[#5C6866]">
                  {recipientName} · {formatSenegalPhone(recipientPhone)}
                </p>
              </Card>
            </div>

            <Card padding="sm" className="space-y-1.5 text-sm">
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#5C6866]">
                <Package className="h-3.5 w-3.5" aria-hidden="true" />
                Colis & créneau
              </p>
              <p className="text-[#222B2A]">
                <strong className="font-semibold">{quantity} colis</strong> · {nature}
              </p>
              {description ? <p className="text-xs text-[#5C6866]">{description}</p> : null}
              <p className="flex items-center gap-1.5 text-xs text-[#5C6866] pt-1">
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {requestedDate ? `Date souhaitée : ${requestedDate} · ` : ''}
                  {DELIVERY_TIME_SLOT_LABELS[timeSlot]}
                </span>
              </p>
            </Card>

            {/* Pricing block */}
            {pricingLoading ? (
              <Card padding="md" className="text-sm text-[#5C6866]">
                Chargement de la grille tarifaire publiée...
              </Card>
            ) : pricingPreview.ok ? (
              <Card padding="md" className="bg-[#123C35] text-white space-y-3 border-none">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#B9F36B] font-medium">
                      Tarif estimatif (grille publiée v{pricingPreview.pricing.ruleVersion})
                    </p>
                    <p className="text-xs text-white/75 mt-0.5">
                      {PILOT_ZONE_MAP[pickupZone].name} → {PILOT_ZONE_MAP[dropoffZone].name}
                    </p>
                  </div>
                  <p className="text-2xl font-semibold tabular-nums text-white">
                    {formatFcfa(pricingPreview.pricing.estimatedTotalFcfa)}
                  </p>
                </div>

                <div className="border-t border-white/15 pt-3 space-y-1.5 text-xs text-white/85">
                  <div className="flex justify-between">
                    <span>Base trajet (1er colis)</span>
                    <span className="tabular-nums">{formatFcfa(pricingPreview.pricing.baseFeeFcfa)}</span>
                  </div>
                  {pricingPreview.pricing.parcelCount > 1 ? (
                    <div className="flex justify-between">
                      <span>
                        Colis supplémentaires ({pricingPreview.pricing.parcelCount - 1} ×{' '}
                        {formatFcfa(pricingPreview.pricing.extraParcelFeeFcfa)})
                      </span>
                      <span className="tabular-nums">
                        +{formatFcfa(pricingPreview.pricing.extraParcelTotalFcfa)}
                      </span>
                    </div>
                  ) : null}
                </div>

                <p className="text-[11px] text-white/70 leading-relaxed">
                  Montant entier en FCFA vérifié par les règles Firestore contre la grille publiée.
                  Ce tarif reste un <strong>tarif estimatif</strong> jusqu’à la validation opérationnelle finale.
                </p>
              </Card>
            ) : (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-[#C93B2B]/30 bg-[#FDF1EF] px-4 py-3 text-sm text-[#8F261A]"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-medium">
                    {pricingRules.length === 0
                      ? 'Grille tarifaire Firestore non initialisée'
                      : 'Trajet non couvert par la grille active'}
                  </p>
                  <p className="text-xs mt-1">
                    {pricingRules.length === 0
                      ? 'Un administrateur doit publier la grille tarifaire pilote dans Firestore avant que les demandes réelles puissent être confirmées.'
                      : pricingPreview.error}
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : null}

        {/* Footer navigation */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-2 border-t border-[#E2E0D8]">
          {step > 1 ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setSubmitError(null);
                setStep((prev) => (prev > 1 ? ((prev - 1) as WizardStep) : prev));
              }}
              disabled={submitting}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Retour</span>
            </Button>
          ) : (
            <Button type="button" variant="ghost" onClick={onClose} disabled={submitting}>
              Fermer
            </Button>
          )}

          {step < 4 ? (
            <Button type="button" onClick={handleNext}>
              <span>Continuer</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={submitting || pricingLoading || !pricingPreview.ok}
            >
              {submitting ? 'Enregistrement...' : 'Confirmer la demande'}
            </Button>
          )}
        </div>
      </div>
    </ModalSheet>
  );
}
