import type { ReactNode } from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { NiokoLogo } from '@/src/components/ui/NiokoLogo';
import { APP_CONFIG } from '@/src/config/app';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  onBackHome: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthLayout({
  title,
  subtitle,
  onBackHome,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#F5F4EF] text-[#222B2A] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand Column (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between p-10 bg-[#123C35] text-white relative overflow-hidden">
        <div className="space-y-8 relative z-10">
          <button
            type="button"
            onClick={onBackHome}
            className="cursor-pointer"
            aria-label="Retour à l’accueil NIOKO"
          >
            <NiokoLogo tone="light" size="lg" />
          </button>

          <div className="space-y-4 max-w-sm">
            <p className="text-xs font-medium text-[#B9F36B]">
              Dakar · Cambérène 2 · Yoff · Parcelles Assainies
            </p>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] leading-[1.15]">
              Accès sécurisé à votre espace NIOKO.
            </h2>
            <p className="text-sm text-[#D6E5E1] leading-relaxed">
              {APP_CONFIG.parcelOnlyNotice}
            </p>
          </div>
        </div>

        <div className="relative z-10 pt-6 border-t border-white/15 space-y-2 text-xs text-[#C6DCD7]">
          <div className="flex items-center gap-2 text-[#B9F36B] font-medium">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Protection des comptes et des rôles</span>
          </div>
          <p>
            Aucun rôle administrateur ne peut être attribué depuis l’inscription publique. Les dossiers conducteurs sont vérifiés avant activation.
          </p>
        </div>
      </aside>

      {/* Right Form Column */}
      <div className="lg:col-span-7 flex flex-col">
        <header className="h-16 px-4 sm:px-8 flex items-center justify-between border-b border-[#E2E0D8] lg:border-b-0 bg-[#FAF9F6] lg:bg-transparent">
          <div className="lg:hidden">
            <NiokoLogo size="sm" />
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#123C35] hover:underline cursor-pointer whitespace-nowrap min-h-[40px]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retour à l’accueil</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-8 sm:py-12">
          <div className="w-full max-w-md space-y-6 nioko-enter">
            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-[28px] font-semibold tracking-[-0.025em] text-[#123C35]">
                {title}
              </h1>
              <p className="text-sm text-[#5C6866] leading-relaxed">{subtitle}</p>
            </div>

            <div className="rounded-[20px] bg-white border border-[#E2E0D8] p-5 sm:p-6">
              {children}
            </div>

            {footer ? (
              <div className="text-center text-xs text-[#5C6866]">{footer}</div>
            ) : null}
          </div>
        </main>
      </div>
    </div>
  );
}
