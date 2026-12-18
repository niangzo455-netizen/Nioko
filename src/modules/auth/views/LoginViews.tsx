import { useState, type FormEvent } from 'react';
import { ArrowRight, Mail, Smartphone } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import {
  requestPasswordReset,
  signInWithEmail,
  signInWithGoogle,
} from '@/src/services/firebase/authService';
import { normalizeAppError } from '@/src/services/errors/AppError';
import type { AuthScreenId } from '@/src/types/user';

interface LoginHubProps {
  onNavigate: (screen: AuthScreenId) => void;
  onSuccess: () => void;
}

export function LoginHubView({ onNavigate, onSuccess }: LoginHubProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
      onSuccess();
    } catch (err) {
      setError(normalizeAppError(err).userMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      {error ? (
        <div
          role="alert"
          className="rounded-[12px] bg-[#FBE9E8] text-[#B4322B] px-3.5 py-2.5 text-xs font-medium"
        >
          {error}
        </div>
      ) : null}

      <Button
        variant="primary"
        fullWidth
        size="lg"
        onClick={() => onNavigate('login-email')}
      >
        <Mail className="h-4 w-4" aria-hidden="true" />
        <span>Continuer par e-mail</span>
      </Button>

      <Button
        variant="secondary"
        fullWidth
        size="lg"
        onClick={() => onNavigate('login-phone')}
      >
        <Smartphone className="h-4 w-4" aria-hidden="true" />
        <span>Continuer par téléphone (+221)</span>
      </Button>

      <div className="flex items-center gap-3 py-1">
        <div className="h-px flex-1 bg-[#E2E0D8]" />
        <span className="text-xs text-[#5C6866]">ou</span>
        <div className="h-px flex-1 bg-[#E2E0D8]" />
      </div>

      <Button
        variant="secondary"
        fullWidth
        disabled={loading}
        onClick={() => {
          void handleGoogle();
        }}
      >
        <span>{loading ? 'Connexion en cours...' : 'Continuer avec Google'}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Button>

      <div className="pt-3 border-t border-[#E2E0D8] flex flex-wrap items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onClick={() => onNavigate('register')}
          className="font-medium text-[#123C35] hover:underline cursor-pointer"
        >
          Créer un compte
        </button>
        <button
          type="button"
          onClick={() => onNavigate('forgot-password')}
          className="text-[#5C6866] hover:text-[#123C35] cursor-pointer"
        >
          Mot de passe oublié ?
        </button>
      </div>
    </div>
  );
}

export function EmailLoginView({ onNavigate, onSuccess }: LoginHubProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Renseignez votre adresse e-mail et votre mot de passe.');
      return;
    }
    setLoading(true);
    try {
      await signInWithEmail(email, password);
      onSuccess();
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
          className="rounded-[12px] bg-[#FBE9E8] text-[#B4322B] px-3.5 py-2.5 text-xs font-medium"
        >
          {error}
        </div>
      ) : null}

      <Input
        id="login-email"
        type="email"
        label="Adresse e-mail"
        placeholder="exemple@boutique.sn"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <Input
        id="login-password"
        type="password"
        label="Mot de passe"
        placeholder="Votre mot de passe"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => onNavigate('forgot-password')}
          className="text-xs text-[#5C6866] hover:text-[#123C35] cursor-pointer"
        >
          Mot de passe oublié ?
        </button>
      </div>

      <Button type="submit" variant="primary" fullWidth size="lg" disabled={loading}>
        {loading ? 'Connexion...' : 'Se connecter'}
      </Button>

      <div className="pt-2 flex items-center justify-between text-xs">
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="text-[#5C6866] hover:text-[#123C35] cursor-pointer"
        >
          Autres méthodes
        </button>
        <button
          type="button"
          onClick={() => onNavigate('register')}
          className="font-medium text-[#123C35] hover:underline cursor-pointer"
        >
          Créer un compte
        </button>
      </div>
    </form>
  );
}

export function ForgotPasswordView({
  onNavigate,
}: {
  onNavigate: (screen: AuthScreenId) => void;
}) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError('Saisissez votre adresse e-mail.');
      return;
    }
    setLoading(true);
    try {
      await requestPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(normalizeAppError(err).userMessage);
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="space-y-4">
        <div
          role="status"
          className="rounded-[12px] bg-[#E8F4EE] text-[#16794F] px-3.5 py-3 text-xs font-medium leading-relaxed"
        >
          Si un compte correspond à <strong>{email}</strong>, un lien de réinitialisation a été envoyé.
        </div>
        <Button
          variant="primary"
          fullWidth
          onClick={() => onNavigate('login-email')}
        >
          Retour à la connexion
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      {error ? (
        <div
          role="alert"
          className="rounded-[12px] bg-[#FBE9E8] text-[#B4322B] px-3.5 py-2.5 text-xs font-medium"
        >
          {error}
        </div>
      ) : null}

      <Input
        id="reset-email"
        type="email"
        label="Adresse e-mail du compte"
        placeholder="exemple@boutique.sn"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <Button type="submit" variant="primary" fullWidth size="lg" disabled={loading}>
        {loading ? 'Envoi en cours...' : 'Envoyer le lien de réinitialisation'}
      </Button>

      <button
        type="button"
        onClick={() => onNavigate('login')}
        className="w-full text-center text-xs text-[#5C6866] hover:text-[#123C35] cursor-pointer pt-1"
      >
        Retour à la connexion
      </button>
    </form>
  );
}
