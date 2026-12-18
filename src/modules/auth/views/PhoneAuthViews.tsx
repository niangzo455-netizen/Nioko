import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import {
  clearRecaptcha,
  confirmPhoneOtp,
  sendPhoneOtp,
} from '@/src/services/firebase/authService';
import {
  appendAuditLog,
  ensureUserDocument,
  syncAuthVerificationFlags,
} from '@/src/services/firebase/userService';
import { normalizeToE164 } from '@/src/utils/phone';
import { normalizeAppError } from '@/src/services/errors/AppError';
import type { AuthScreenId } from '@/src/types/user';

const RECAPTCHA_CONTAINER_ID = 'nioko-recaptcha-container';

interface PhoneLoginViewProps {
  mode?: 'sign-in' | 'link';
  onCodeSent: (e164Phone: string) => void;
  onCancel: () => void;
}

export function PhoneLoginView({
  mode = 'sign-in',
  onCodeSent,
  onCancel,
}: PhoneLoginViewProps) {
  const [phoneInput, setPhoneInput] = useState('+221 ');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      clearRecaptcha();
    };
  }, []);

  const normalizedPreview = normalizeToE164(phoneInput);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const e164 = await sendPhoneOtp(phoneInput, RECAPTCHA_CONTAINER_ID, mode);
      onCodeSent(e164);
    } catch (err) {
      setError(normalizeAppError(err).userMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      {error ? (
        <div
          role="alert"
          className="rounded-[12px] bg-[#FBE9E8] text-[#B4322B] px-3.5 py-2.5 text-xs font-medium leading-relaxed"
        >
          {error}
        </div>
      ) : null}

      <Input
        id="phone-e164"
        type="tel"
        label="Numéro mobile (Sénégal +221)"
        placeholder="+221 77 123 45 67"
        autoComplete="tel"
        value={phoneInput}
        onChange={(e) => setPhoneInput(e.target.value)}
        helperText={
          normalizedPreview
            ? `Format international : ${normalizedPreview} · Utilisez les numéros de test Firebase en développement.`
            : 'Région SMS autorisée par défaut : Sénégal (+221).'
        }
        required
      />

      <div id={RECAPTCHA_CONTAINER_ID} className="empty:hidden overflow-x-auto" />

      <p className="text-[11px] text-[#5C6866] leading-relaxed">
        Protection anti-robot reCAPTCHA activée lors de l’envoi du code SMS.
      </p>

      <Button type="submit" variant="primary" fullWidth size="lg" disabled={loading}>
        {loading ? 'Envoi du code...' : 'Recevoir le code OTP'}
      </Button>

      <button
        type="button"
        onClick={onCancel}
        className="w-full text-center text-xs text-[#5C6866] hover:text-[#123C35] cursor-pointer pt-1"
      >
        Annuler
      </button>
    </form>
  );
}

interface VerifyOtpViewProps {
  phoneE164: string;
  onVerified: (mode: 'sign-in' | 'link') => void;
  onBack: (screen: AuthScreenId) => void;
}

export function VerifyOtpView({
  phoneE164,
  onVerified,
  onBack,
}: VerifyOtpViewProps) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { user, mode } = await confirmPhoneOtp(code);
      if (mode === 'link') {
        await syncAuthVerificationFlags(user);
        await appendAuditLog({
          actorId: user.uid,
          action: 'PROVIDER_LINKED',
          targetId: user.uid,
          targetType: 'user',
          metadata: { provider: 'phone' },
        });
      } else {
        await ensureUserDocument(user);
      }
      onVerified(mode);
    } catch (err) {
      setAttempts((prev) => prev + 1);
      setError(normalizeAppError(err).userMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <div className="rounded-[12px] bg-[#FAF9F6] border border-[#E2E0D8] px-3.5 py-2.5 text-xs text-[#5C6866]">
        Code à 6 chiffres envoyé au{' '}
        <strong className="font-mono text-[#123C35]">{phoneE164}</strong>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-[12px] bg-[#FBE9E8] text-[#B4322B] px-3.5 py-2.5 text-xs font-medium"
        >
          {error}
          {attempts >= 3 ? ' Demandez un nouveau code si besoin.' : ''}
        </div>
      ) : null}

      <Input
        id="otp-code"
        type="text"
        inputMode="numeric"
        maxLength={6}
        label="Code de vérification (OTP)"
        placeholder="123456"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
        required
      />

      <Button
        type="submit"
        variant="primary"
        fullWidth
        size="lg"
        disabled={loading || code.length !== 6}
      >
        {loading ? 'Vérification...' : 'Valider le code'}
      </Button>

      <button
        type="button"
        onClick={() => onBack('login-phone')}
        className="w-full text-center text-xs text-[#5C6866] hover:text-[#123C35] cursor-pointer pt-1"
      >
        Renvoyer ou changer de numéro
      </button>
    </form>
  );
}
