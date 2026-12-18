import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, Smartphone } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { linkEmailToCurrentAccount } from '@/src/services/firebase/authService';
import {
  appendAuditLog,
  syncAuthVerificationFlags,
} from '@/src/services/firebase/userService';
import { normalizeAppError } from '@/src/services/errors/AppError';
import { useAuth } from '../AuthContext';

interface AccountLinkingViewProps {
  onStartPhoneLink: () => void;
  onDone: () => void;
}

export function AccountLinkingView({
  onStartPhoneLink,
  onDone,
}: AccountLinkingViewProps) {
  const { firebaseUser, refreshSession } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasEmailProvider = Boolean(
    firebaseUser?.providerData.some(
      (p) => p.providerId === 'password' || p.providerId === 'google.com'
    )
  );
  const hasPhoneProvider = Boolean(
    firebaseUser?.providerData.some((p) => p.providerId === 'phone')
  );

  const handleLinkEmail = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    if (password.length < 8) {
      setError('Choisissez un mot de passe d’au moins 8 caractères.');
      return;
    }
    setLoading(true);
    try {
      const updated = await linkEmailToCurrentAccount(email, password);
      await syncAuthVerificationFlags(updated);
      await appendAuditLog({
        actorId: updated.uid,
        action: 'PROVIDER_LINKED',
        targetId: updated.uid,
        targetType: 'user',
        metadata: { provider: 'password' },
      });
      await refreshSession();
      setMessage('Adresse e-mail liée. Vérifiez le lien reçu dans votre boîte mail.');
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(normalizeAppError(err).userMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2.5">
        <div className="rounded-[12px] border border-[#E2E0D8] p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Mail className="h-4 w-4 text-[#123C35] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#123C35]">E-mail / Google</p>
              <p className="text-xs text-[#5C6866] truncate">
                {firebaseUser?.email
                  ? `${firebaseUser.email}${firebaseUser.emailVerified ? ' · Vérifiée' : ' · À vérifier'}`
                  : 'Non associé'}
              </p>
            </div>
          </div>
          {hasEmailProvider && firebaseUser?.emailVerified ? (
            <CheckCircle2 className="h-4 w-4 text-[#16794F] shrink-0" aria-hidden="true" />
          ) : null}
        </div>

        <div className="rounded-[12px] border border-[#E2E0D8] p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Smartphone className="h-4 w-4 text-[#123C35] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#123C35]">Téléphone OTP</p>
              <p className="text-xs text-[#5C6866] font-mono truncate">
                {firebaseUser?.phoneNumber ?? 'Non associé'}
              </p>
            </div>
          </div>
          {hasPhoneProvider ? (
            <CheckCircle2 className="h-4 w-4 text-[#16794F] shrink-0" aria-hidden="true" />
          ) : null}
        </div>
      </div>

      {message ? (
        <p role="status" className="rounded-[12px] bg-[#E8F4EE] text-[#16794F] px-3.5 py-2.5 text-xs font-medium">
          {message}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="rounded-[12px] bg-[#FBE9E8] text-[#B4322B] px-3.5 py-2.5 text-xs font-medium">
          {error}
        </p>
      ) : null}

      {!hasPhoneProvider ? (
        <Button variant="secondary" fullWidth onClick={onStartPhoneLink}>
          <Smartphone className="h-4 w-4" aria-hidden="true" />
          <span>Associer mon numéro (+221)</span>
        </Button>
      ) : null}

      {!hasEmailProvider ? (
        <form onSubmit={(e) => void handleLinkEmail(e)} className="space-y-3 pt-2 border-t border-[#E2E0D8]">
          <p className="text-xs font-medium text-[#123C35]">
            Associer une adresse e-mail à ce compte
          </p>
          <Input
            id="link-email"
            type="email"
            label="Adresse e-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            id="link-password"
            type="password"
            label="Définir un mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" variant="primary" fullWidth disabled={loading}>
            {loading ? 'Liaison...' : 'Associer l’e-mail'}
          </Button>
        </form>
      ) : null}

      <p className="text-[11px] text-[#5C6866] leading-relaxed">
        Sécurité : aucune fusion automatique n’est effectuée si l’identifiant est déjà utilisé par un autre compte.
      </p>

      <Button variant="ghost" fullWidth onClick={onDone}>
        Retour
      </Button>
    </div>
  );
}
