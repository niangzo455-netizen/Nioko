import { useState, type FormEvent } from 'react';
import { Bike, Store } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { signUpWithEmail } from '@/src/services/firebase/authService';
import { ensureUserDocument } from '@/src/services/firebase/userService';
import { normalizeAppError } from '@/src/services/errors/AppError';
import type { SelfAssignableRole } from '@/src/types';
import type { AuthScreenId } from '@/src/types/user';

interface RegisterViewProps {
  onNavigate: (screen: AuthScreenId) => void;
  onRegistered: (role: SelfAssignableRole) => void;
}

export function RegisterView({ onNavigate, onRegistered }: RegisterViewProps) {
  const [role, setRole] = useState<SelfAssignableRole>('merchant');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (displayName.trim().length < 2) {
      setError('Indiquez votre nom complet ou celui du responsable.');
      return;
    }
    if (password.length < 8) {
      setError('Choisissez un mot de passe d’au moins 8 caractères.');
      return;
    }

    setLoading(true);
    try {
      const user = await signUpWithEmail(displayName, email, password);
      await ensureUserDocument(user, role, displayName);
      onRegistered(role);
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

      <div className="space-y-2">
        <p className="text-xs font-medium text-[#222B2A]">
          Type de compte souhaité
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setRole('merchant')}
            className={`min-h-[68px] rounded-[12px] border p-3 text-left transition-colors cursor-pointer ${
              role === 'merchant'
                ? 'border-[#123C35] bg-[#123C35] text-white'
                : 'border-[#E2E0D8] bg-white text-[#222B2A] hover:border-[#123C35]/40'
            }`}
          >
            <Store className="h-4 w-4 mb-1.5" aria-hidden="true" />
            <p className="text-xs font-semibold">Commerçant</p>
          </button>
          <button
            type="button"
            onClick={() => setRole('courier')}
            className={`min-h-[68px] rounded-[12px] border p-3 text-left transition-colors cursor-pointer ${
              role === 'courier'
                ? 'border-[#123C35] bg-[#123C35] text-white'
                : 'border-[#E2E0D8] bg-white text-[#222B2A] hover:border-[#123C35]/40'
            }`}
          >
            <Bike className="h-4 w-4 mb-1.5" aria-hidden="true" />
            <p className="text-xs font-semibold">Conducteur moto</p>
          </button>
        </div>
        <p className="text-[11px] text-[#5C6866]">
          La demande de rôle est enregistrée séparément du rôle actif. L’accès administrateur n’est pas disponible à l’inscription publique.
        </p>
      </div>

      <Input
        id="register-name"
        label="Nom complet"
        placeholder="Ex. Ndeye Fatou Diop"
        autoComplete="name"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
        required
      />

      <Input
        id="register-email"
        type="email"
        label="Adresse e-mail"
        placeholder="exemple@boutique.sn"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <Input
        id="register-password"
        type="password"
        label="Mot de passe"
        placeholder="Minimum 8 caractères"
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />

      <Button type="submit" variant="primary" fullWidth size="lg" disabled={loading}>
        {loading ? 'Création du compte...' : 'Créer mon compte'}
      </Button>

      <div className="pt-2 flex items-center justify-between text-xs">
        <button
          type="button"
          onClick={() => onNavigate('login-phone')}
          className="text-[#5C6866] hover:text-[#123C35] cursor-pointer"
        >
          Utiliser mon téléphone
        </button>
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="font-medium text-[#123C35] hover:underline cursor-pointer"
        >
          Déjà inscrit ?
        </button>
      </div>
    </form>
  );
}
