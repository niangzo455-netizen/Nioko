import { useState, type FormEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { Select } from '@/src/components/ui/Select';
import { PILOT_ZONES } from '@/src/config/app';
import {
  MERCHANT_CATEGORIES,
  computeCourierCompletion,
  computeMerchantCompletion,
} from '@/src/modules/onboarding/profileValidation';
import {
  saveCourierProfile,
  saveMerchantProfile,
} from '@/src/services/firebase/userService';
import { normalizeAppError } from '@/src/services/errors/AppError';
import { useAuth } from '../AuthContext';
import type { PilotZoneId } from '@/src/types';

const ZONE_OPTIONS = PILOT_ZONES.map((z) => ({ value: z.id, label: z.name }));
const CATEGORY_OPTIONS = MERCHANT_CATEGORIES.map((c) => ({ value: c, label: c }));

function ProgressMeter({ completed, total, percent }: { completed: number; total: number; percent: number }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[#123C35]">Progression du dossier</span>
        <span className="text-[#5C6866] tabular-nums">
          {completed}/{total} · {percent}%
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-[#E2E0D8] overflow-hidden" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div
          className="h-full rounded-full bg-[#123C35] transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export function OnboardingMerchantView({
  onComplete,
}: {
  onComplete: (mode: 'incomplete' | 'pending') => void;
}) {
  const { firebaseUser, merchantProfile, refreshSession } = useAuth();
  const [businessName, setBusinessName] = useState(merchantProfile?.businessName ?? '');
  const [ownerFullName, setOwnerFullName] = useState(
    merchantProfile?.ownerFullName ?? firebaseUser?.displayName ?? ''
  );
  const [businessPhone, setBusinessPhone] = useState(
    merchantProfile?.businessPhone ?? firebaseUser?.phoneNumber ?? '+221 '
  );
  const [businessEmail, setBusinessEmail] = useState(
    merchantProfile?.businessEmail ?? firebaseUser?.email ?? ''
  );
  const [businessCategory, setBusinessCategory] = useState(
    merchantProfile?.businessCategory ?? MERCHANT_CATEGORIES[0]
  );
  const [zone, setZone] = useState<PilotZoneId>(merchantProfile?.zone ?? 'camberene-2');
  const [address, setAddress] = useState(merchantProfile?.address ?? '');
  const [description, setDescription] = useState(merchantProfile?.description ?? '');
  const [loadingMode, setLoadingMode] = useState<'incomplete' | 'pending' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const progress = computeMerchantCompletion({
    businessName,
    ownerFullName,
    businessPhone,
    businessCategory,
    zone,
    address,
  });

  const handleSave = async (mode: 'incomplete' | 'pending') => {
    if (!firebaseUser) return;
    setError(null);
    setLoadingMode(mode);
    try {
      await saveMerchantProfile(
        firebaseUser.uid,
        {
          businessName,
          ownerFullName,
          businessPhone,
          businessEmail: businessEmail.trim() || null,
          businessCategory,
          zone,
          address,
          description: description.trim() || null,
        },
        mode,
        merchantProfile
      );
      await refreshSession();
      onComplete(mode);
    } catch (err) {
      setError(normalizeAppError(err).userMessage);
    } finally {
      setLoadingMode(null);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void handleSave('pending');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <ProgressMeter {...progress} />

      {merchantProfile?.verificationStatus === 'rejected' && merchantProfile.rejectionReason ? (
        <div
          role="alert"
          className="rounded-[12px] bg-[#FBE9E8] text-[#B4322B] p-3.5 text-xs space-y-1"
        >
          <p className="font-semibold flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Corrections demandées par l’administration</span>
          </p>
          <p className="leading-relaxed">{merchantProfile.rejectionReason}</p>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="rounded-[12px] bg-[#FBE9E8] text-[#B4322B] px-3.5 py-2.5 text-xs font-medium">
          {error}
        </p>
      ) : null}

      <Input
        id="merchant-name"
        label="Nom de la boutique / commerce"
        placeholder="Ex. Atelier Ndeye Fatou"
        value={businessName}
        onChange={(e) => setBusinessName(e.target.value)}
        required
      />

      <Input
        id="merchant-owner"
        label="Nom complet du responsable"
        placeholder="Ex. Ndeye Fatou Diop"
        value={ownerFullName}
        onChange={(e) => setOwnerFullName(e.target.value)}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          id="merchant-phone"
          type="tel"
          label="Téléphone (+221)"
          placeholder="+221 77 123 45 67"
          value={businessPhone}
          onChange={(e) => setBusinessPhone(e.target.value)}
          required
        />
        <Input
          id="merchant-email"
          type="email"
          label="E-mail (facultatif)"
          placeholder="contact@boutique.sn"
          value={businessEmail}
          onChange={(e) => setBusinessEmail(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Select
          id="merchant-category"
          label="Catégorie d’activité"
          value={businessCategory}
          onChange={(e) => setBusinessCategory(e.target.value)}
          options={CATEGORY_OPTIONS}
        />
        <Select
          id="merchant-zone"
          label="Zone pilote principale"
          value={zone}
          onChange={(e) => setZone(e.target.value as PilotZoneId)}
          options={ZONE_OPTIONS}
        />
      </div>

      <Input
        id="merchant-address"
        label="Adresse ou quartier d’activité"
        placeholder="Ex. Face Station Shell, Villa 18"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
      />

      <div className="space-y-1.5">
        <label htmlFor="merchant-description" className="block text-xs font-medium text-[#222B2A]">
          Description de l’activité (facultative)
        </label>
        <textarea
          id="merchant-description"
          rows={3}
          maxLength={500}
          placeholder="Types de produits vendus, horaires de retrait..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-[12px] border border-[#E2E0D8] bg-white px-3.5 py-2.5 text-sm text-[#222B2A] placeholder:text-[#8A9492] focus:outline-none focus:border-[#123C35] transition-colors resize-none"
        />
      </div>

      <p className="text-[11px] text-[#5C6866] leading-relaxed">
        Logo ou photo de boutique : le téléversement sera disponible dès l’activation de Firebase Storage.
      </p>

      <div className="flex flex-col gap-2 pt-1">
        <Button
          type="submit"
          variant="primary"
          fullWidth
          size="lg"
          disabled={loadingMode !== null}
        >
          {loadingMode === 'pending'
            ? 'Envoi du dossier...'
            : merchantProfile?.verificationStatus === 'rejected'
              ? 'Corriger et renvoyer mon dossier'
              : 'Soumettre mon dossier pour validation'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          fullWidth
          disabled={loadingMode !== null}
          onClick={() => void handleSave('incomplete')}
        >
          {loadingMode === 'incomplete'
            ? 'Sauvegarde...'
            : 'Enregistrer en brouillon (incomplet)'}
        </Button>
      </div>
    </form>
  );
}

export function OnboardingCourierView({
  onComplete,
}: {
  onComplete: (mode: 'incomplete' | 'pending') => void;
}) {
  const { firebaseUser, courierProfile, refreshSession } = useAuth();
  const [fullName, setFullName] = useState(
    courierProfile?.fullName ?? firebaseUser?.displayName ?? ''
  );
  const [phoneNumber, setPhoneNumber] = useState(
    courierProfile?.phoneNumber ?? firebaseUser?.phoneNumber ?? '+221 '
  );
  const [email, setEmail] = useState(courierProfile?.email ?? firebaseUser?.email ?? '');
  const [residenceZone, setResidenceZone] = useState<PilotZoneId>(
    courierProfile?.residenceZone ?? 'camberene-2'
  );
  const [residenceAddress, setResidenceAddress] = useState(
    courierProfile?.residenceAddress ?? ''
  );
  const [vehicleBrandModel, setVehicleBrandModel] = useState(
    courierProfile?.vehicleBrandModel ?? ''
  );
  const [vehicleRegistration, setVehicleRegistration] = useState(
    courierProfile?.vehicleRegistration ?? ''
  );
  const [vehicleYearInput, setVehicleYearInput] = useState(
    courierProfile?.vehicleYear ? String(courierProfile.vehicleYear) : ''
  );
  const [verificationNotes, setVerificationNotes] = useState(
    courierProfile?.verificationNotes ?? ''
  );
  const [serviceZones, setServiceZones] = useState<PilotZoneId[]>(
    courierProfile?.serviceZones?.length ? courierProfile.serviceZones : ['camberene-2']
  );
  const [loadingMode, setLoadingMode] = useState<'incomplete' | 'pending' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggleZone = (zoneId: PilotZoneId) => {
    setServiceZones((prev) =>
      prev.includes(zoneId)
        ? prev.filter((item) => item !== zoneId)
        : prev.length < 3
          ? [...prev, zoneId]
          : prev
    );
  };

  const progress = computeCourierCompletion({
    fullName,
    phoneNumber,
    residenceZone,
    vehicleBrandModel,
    serviceZones,
  });

  const handleSave = async (mode: 'incomplete' | 'pending') => {
    if (!firebaseUser) return;
    setError(null);
    const trimmedYear = vehicleYearInput.trim();
    const parsedYear = trimmedYear ? Number(trimmedYear) : null;
    if (trimmedYear && (!Number.isInteger(parsedYear) || Number.isNaN(parsedYear))) {
      setError('Indiquez une année de véhicule valide (ex. 2022).');
      return;
    }

    setLoadingMode(mode);
    try {
      await saveCourierProfile(
        firebaseUser.uid,
        {
          fullName,
          phoneNumber,
          email: email.trim() || null,
          residenceZone,
          residenceAddress: residenceAddress.trim() || null,
          vehicleType: 'moto',
          vehicleBrandModel,
          vehicleRegistration: vehicleRegistration.trim() || null,
          vehicleYear: parsedYear,
          verificationNotes: verificationNotes.trim() || null,
          serviceZones,
        },
        mode,
        courierProfile
      );
      await refreshSession();
      onComplete(mode);
    } catch (err) {
      setError(normalizeAppError(err).userMessage);
    } finally {
      setLoadingMode(null);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void handleSave('pending');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <ProgressMeter {...progress} />

      {courierProfile?.verificationStatus === 'rejected' && courierProfile.rejectionReason ? (
        <div
          role="alert"
          className="rounded-[12px] bg-[#FBE9E8] text-[#B4322B] p-3.5 text-xs space-y-1"
        >
          <p className="font-semibold flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Corrections demandées par l’administration</span>
          </p>
          <p className="leading-relaxed">{courierProfile.rejectionReason}</p>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="rounded-[12px] bg-[#FBE9E8] text-[#B4322B] px-3.5 py-2.5 text-xs font-medium">
          {error}
        </p>
      ) : null}

      <Input
        id="courier-name"
        label="Nom complet"
        placeholder="Ex. Mamadou Diallo"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        required
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          id="courier-phone"
          type="tel"
          label="Téléphone (+221)"
          placeholder="+221 77 123 45 67"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          required
        />
        <Input
          id="courier-email"
          type="email"
          label="E-mail (facultatif)"
          placeholder="conducteur@nioko.sn"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Select
          id="courier-residence-zone"
          label="Quartier de résidence"
          value={residenceZone}
          onChange={(e) => setResidenceZone(e.target.value as PilotZoneId)}
          options={ZONE_OPTIONS}
        />
        <Input
          id="courier-residence-address"
          label="Repère / adresse (facultatif)"
          placeholder="Ex. Près du terminus"
          value={residenceAddress}
          onChange={(e) => setResidenceAddress(e.target.value)}
        />
      </div>

      <div className="rounded-[12px] bg-[#FAF9F6] border border-[#E2E0D8] p-3.5 space-y-3">
        <p className="text-xs font-semibold text-[#123C35]">
          Véhicule : Moto (livraison de colis uniquement)
        </p>
        <Input
          id="courier-brand-model"
          label="Marque et modèle de la moto"
          placeholder="Ex. Yamaha Crux Rev, TVS Apache"
          value={vehicleBrandModel}
          onChange={(e) => setVehicleBrandModel(e.target.value)}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            id="courier-plate"
            label="Immatriculation (facultative)"
            placeholder="Ex. DK-482-AB"
            value={vehicleRegistration}
            onChange={(e) => setVehicleRegistration(e.target.value)}
          />
          <Input
            id="courier-year"
            type="number"
            inputMode="numeric"
            min={2000}
            max={2027}
            label="Année (facultative)"
            placeholder="Ex. 2023"
            value={vehicleYearInput}
            onChange={(e) => setVehicleYearInput(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-[#222B2A]">
          Zones pilotes souhaitées (colis uniquement)
        </p>
        <div className="flex flex-wrap gap-2">
          {PILOT_ZONES.map((zone) => {
            const active = serviceZones.includes(zone.id);
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => toggleZone(zone.id)}
                className={`min-h-[38px] px-3 rounded-[10px] text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#123C35] text-white border-[#123C35]'
                    : 'bg-white text-[#222B2A] border-[#E2E0D8] hover:border-[#123C35]/40'
                }`}
              >
                {zone.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="courier-notes" className="block text-xs font-medium text-[#222B2A]">
          Informations complémentaires (facultatives)
        </label>
        <textarea
          id="courier-notes"
          rows={2}
          maxLength={500}
          placeholder="Équipement colis (sac isotherme, top-case), disponibilités..."
          value={verificationNotes}
          onChange={(e) => setVerificationNotes(e.target.value)}
          className="w-full rounded-[12px] border border-[#E2E0D8] bg-white px-3.5 py-2.5 text-sm text-[#222B2A] placeholder:text-[#8A9492] focus:outline-none focus:border-[#123C35] transition-colors resize-none"
        />
      </div>

      <p className="text-[11px] text-[#5C6866] leading-relaxed">
        Votre dossier sera examiné par un administrateur. Vous ne pourrez passer en ligne qu’après approbation complète.
      </p>

      <div className="flex flex-col gap-2 pt-1">
        <Button
          type="submit"
          variant="primary"
          fullWidth
          size="lg"
          disabled={loadingMode !== null}
        >
          {loadingMode === 'pending'
            ? 'Envoi du dossier...'
            : courierProfile?.verificationStatus === 'rejected'
              ? 'Corriger et renvoyer mon dossier'
              : 'Soumettre mon dossier conducteur'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          fullWidth
          disabled={loadingMode !== null}
          onClick={() => void handleSave('incomplete')}
        >
          {loadingMode === 'incomplete'
            ? 'Sauvegarde...'
            : 'Enregistrer en brouillon (incomplet)'}
        </Button>
      </div>
    </form>
  );
}
