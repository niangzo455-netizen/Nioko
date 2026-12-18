import { useState } from 'react';
import {
  ArrowRight,
  Bike,
  Layers,
  Package,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { NiokoLogo } from '@/src/components/ui/NiokoLogo';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { DakarPilotMap } from '@/src/components/ui/DakarPilotMap';
import { PWAInstallButton } from '@/src/components/pwa/PWAInstallButton';
import { AuthPreview } from '@/src/modules/auth/AuthPreview';
import { APP_CONFIG, HERO_IMAGE_PATH } from '@/src/config/app';
import type { PilotZoneId, WorkspaceId } from '@/src/types';

interface LandingPortalProps {
  onSelectWorkspace: (workspace: WorkspaceId) => void;
}

export function LandingPortal({ onSelectWorkspace }: LandingPortalProps) {
  const [selectedZone, setSelectedZone] = useState<PilotZoneId>('camberene-2');
  const [heroError, setHeroError] = useState(false);

  const workspaces: Array<{
    id: WorkspaceId;
    title: string;
    subtitle: string;
    description: string;
    icon: typeof Store;
    cta: string;
  }> = [
    {
      id: 'merchant',
      title: 'Espace commerçant',
      subtitle: 'Boutiques & e-commerçants',
      description:
        'Suivi des expéditions de colis, estimateur tarifaire indicatif en FCFA et aperçu des règlements.',
      icon: Store,
      cta: 'Ouvrir l’espace commerçant',
    },
    {
      id: 'courier',
      title: 'Espace conducteur',
      subtitle: 'Mobile-first · Livraison moto',
      description:
        'File de missions de colis, aperçu de la zone pilote Dakar, suivi des gains et profil vérifié.',
      icon: Bike,
      cta: 'Ouvrir l’espace conducteur',
    },
    {
      id: 'admin',
      title: 'Espace administrateur',
      subtitle: 'Pilotage & supervision',
      description:
        'Centre de dispatch, gestion des commerçants et conducteurs, grille tarifaire et analytique.',
      icon: ShieldCheck,
      cta: 'Ouvrir l’espace admin',
    },
  ];

  const architectureModules = [
    { name: 'auth', role: 'Comptes & rôles sécurisés' },
    { name: 'merchants', role: 'Boutiques partenaires' },
    { name: 'couriers', role: 'Flotte livraison moto' },
    { name: 'deliveries', role: 'Cycle de vie des colis' },
    { name: 'dispatch', role: 'Affectation par zone' },
    { name: 'payments', role: 'Wave · Orange Money · Espèces' },
    { name: 'analytics', role: 'Indicateurs pilote Dakar' },
  ];

  return (
    <div className="min-h-screen bg-[#F5F4EF] text-[#222B2A] flex flex-col">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F5F4EF]/92 backdrop-blur-md border-b border-[#E2E0D8]">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onSelectWorkspace('home')}
            className="cursor-pointer whitespace-nowrap shrink-0"
            aria-label="NIOKO Accueil"
          >
            <NiokoLogo size="md" />
          </button>

          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#465250]"
          >
            <button
              type="button"
              onClick={() => onSelectWorkspace('merchant')}
              className="hover:text-[#123C35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Commerçant
            </button>
            <button
              type="button"
              onClick={() => onSelectWorkspace('courier')}
              className="hover:text-[#123C35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Conducteur
            </button>
            <button
              type="button"
              onClick={() => onSelectWorkspace('admin')}
              className="hover:text-[#123C35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Administration
            </button>
            <button
              type="button"
              onClick={() => onSelectWorkspace('design-system')}
              className="hover:text-[#123C35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Design system
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            <Button
              variant="primary"
              size="sm"
              onClick={() => onSelectWorkspace('merchant')}
            >
              <span>Ouvrir la démo</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14 space-y-12 sm:space-y-16">
        {/* Hero Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <p className="text-xs font-medium text-[#5C6866]">
                Dakar · Cambérène 2 · Yoff · Parcelles Assainies
              </p>
              <h1 className="text-[2.25rem] sm:text-[2.75rem] lg:text-[3.1rem] font-semibold tracking-[-0.035em] leading-[1.08] text-[#123C35]">
                La livraison urbaine de colis conçue pour Dakar.
              </h1>
              <p className="text-base sm:text-[17px] text-[#465250] leading-relaxed max-w-xl">
                NIOKO connecte les commerçants indépendants et les conducteurs de livraison partenaires. Exclusivement dédié aux colis et commandes commerciales, sans transport de personnes.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => onSelectWorkspace('merchant')}
                >
                  <span>Explorer l’espace commerçant</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => onSelectWorkspace('design-system')}
                >
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>Voir le design system</span>
                </Button>
              </div>
              <p className="text-xs text-[#5C6866]">
                Étape 01 · Socle technique, design system et maquettes fonctionnelles avec données de démonstration.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="relative w-full min-h-[260px] lg:min-h-[380px] rounded-[24px] overflow-hidden border border-[#E2E0D8] bg-[#123C35]">
              {!heroError ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Moto de livraison urbaine de colis NIOKO garée sur un boulevard ensoleillé à Dakar"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-white nioko-grid-pattern">
                  <Package className="h-12 w-12 text-[#B9F36B] mb-3" aria-hidden="true" />
                  <p className="text-lg font-semibold">NIOKO · Livraison de colis</p>
                  <p className="text-xs text-[#C6DCD7] mt-1">
                    Cambérène 2 · Yoff · Parcelles Assainies
                  </p>
                </div>
              )}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0C2A25]/85 via-[#0C2A25]/35 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
                <div>
                  <p className="text-xs text-[#B9F36B] font-medium">
                    Colis &amp; commandes uniquement
                  </p>
                  <p className="text-base sm:text-lg font-semibold mt-0.5">
                    Pilote Dakar Nord
                  </p>
                </div>
                <p className="text-xs text-[#E4EEEC] tabular-nums shrink-0">
                  Tarifs en FCFA
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Three Workspaces Row */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#123C35]">
                Trois espaces métiers
              </h2>
              <p className="text-sm text-[#5C6866] mt-1">
                Maquettes navigables et responsives — mobile, tablette et desktop.
              </p>
            </div>
            <p className="text-xs text-[#5C6866]">
              Données de démonstration non persistantes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {workspaces.map((space) => {
              const Icon = space.icon;
              return (
                <Card
                  key={space.id}
                  padding="md"
                  className="flex flex-col justify-between gap-6 transition-colors hover:border-[#123C35]/45"
                >
                  <div className="space-y-4">
                    <div className="h-11 w-11 rounded-[14px] bg-[#123C35] text-[#B9F36B] flex items-center justify-center">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-[#123C35]">
                        {space.title}
                      </h3>
                      <p className="text-xs text-[#5C6866] mt-0.5">
                        {space.subtitle}
                      </p>
                    </div>
                    <p className="text-sm text-[#465250] leading-relaxed">
                      {space.description}
                    </p>
                  </div>

                  <Button
                    variant="secondary"
                    fullWidth
                    onClick={() => onSelectWorkspace(space.id)}
                  >
                    <span>{space.cta}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Pilot Map + Architecture */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#123C35]">
                Zone de lancement pilote
              </h2>
              <p className="text-sm text-[#5C6866] mt-1">
                Trois quartiers denses reliés par des axes rapides pour tester la ponctualité des courses.
              </p>
            </div>
            <DakarPilotMap
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
            />
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#123C35]">
                Architecture modulaire
              </h2>
              <p className="text-sm text-[#5C6866] mt-1">
                Sept modules indépendants et quatre services découplés, prêts pour Firebase et Cloud Run.
              </p>
            </div>

            <Card padding="none" className="overflow-hidden">
              <ul className="divide-y divide-[#E2E0D8]">
                {architectureModules.map((mod) => (
                  <li
                    key={mod.name}
                    className="px-5 py-3 flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="font-mono text-xs font-semibold text-[#123C35]">
                      modules/{mod.name}
                    </span>
                    <span className="text-xs text-[#5C6866] text-right">
                      {mod.role}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </section>

        {/* Auth Readiness */}
        <AuthPreview onEnterWorkspace={onSelectWorkspace} />
      </main>

      <footer className="border-t border-[#E2E0D8] bg-[#FAF9F6]">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#5C6866]">
          <div className="flex items-center gap-3">
            <NiokoLogo size="sm" />
            <span>· {APP_CONFIG.city}, {APP_CONFIG.country}</span>
          </div>
          <p>{APP_CONFIG.parcelOnlyNotice}</p>
        </div>
      </footer>
    </div>
  );
}
