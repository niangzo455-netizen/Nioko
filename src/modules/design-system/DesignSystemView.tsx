import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Package, Search } from 'lucide-react';
import { NiokoLogo } from '@/src/components/ui/NiokoLogo';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Input } from '@/src/components/ui/Input';
import { Select } from '@/src/components/ui/Select';
import { StatusText } from '@/src/components/ui/StatusText';
import { SegmentedControl } from '@/src/components/ui/SegmentedControl';
import { StatBlock } from '@/src/components/ui/StatBlock';
import { Avatar } from '@/src/components/ui/Avatar';
import { EmptyState } from '@/src/components/ui/EmptyState';
import { MERCHANT_AVATAR_PATH } from '@/src/config/app';
import { formatFcfa } from '@/src/utils/formatters';
import type { WorkspaceId } from '@/src/types';

interface DesignSystemViewProps {
  onSelectWorkspace: (workspace: WorkspaceId) => void;
}

export function DesignSystemView({ onSelectWorkspace }: DesignSystemViewProps) {
  const [segment, setSegment] = useState<'toutes' | 'standard' | 'express'>('toutes');
  const [sampleText, setSampleText] = useState('');

  const swatches = [
    { name: 'Vert profond', hex: '#123C35', role: 'Marque, navigation, titres', text: 'text-white' },
    { name: 'Vert lime', hex: '#B9F36B', role: 'Accents, actions actives', text: 'text-[#123C35]' },
    { name: 'Ivoire', hex: '#F5F4EF', role: 'Toile de fond principale', text: 'text-[#222B2A]' },
    { name: 'Charbon', hex: '#222B2A', role: 'Texte courant haute lisibilité', text: 'text-white' },
    { name: 'Surface claire', hex: '#FFFFFF', role: 'Cartes & tableaux', text: 'text-[#222B2A]' },
    { name: 'Filet discret', hex: '#E2E0D8', role: 'Séparations géométriques', text: 'text-[#222B2A]' },
  ];

  return (
    <div className="min-h-screen bg-[#F5F4EF] text-[#222B2A]">
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E2E0D8]">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSelectWorkspace('home')}
              aria-label="Retour au portail"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Accueil</span>
            </Button>
            <NiokoLogo size="sm" />
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onSelectWorkspace('merchant')}
          >
            Ouvrir un espace
          </Button>
        </div>
      </header>

      <main className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 nioko-enter">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#5C6866]">
            Étape 01 · Fondations visuelles
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[#123C35]">
            Design system NIOKO
          </h1>
          <p className="text-sm text-[#5C6866] max-w-2xl">
            Palette géométrique, typographie Inter, montants tabulaires en FCFA et composants réutilisables partagés entre les espaces commerçant, conducteur et administrateur.
          </p>
        </div>

        {/* Palette */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#123C35]">Palette officielle</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {swatches.map((swatch) => (
              <div
                key={swatch.hex}
                className="rounded-[20px] overflow-hidden border border-[#E2E0D8] bg-white"
              >
                <div
                  className={`h-24 p-4 flex items-end justify-between ${swatch.text}`}
                  style={{ backgroundColor: swatch.hex }}
                >
                  <span className="font-mono text-xs font-medium">{swatch.hex}</span>
                </div>
                <div className="p-4">
                  <p className="text-sm font-semibold text-[#123C35]">{swatch.name}</p>
                  <p className="text-xs text-[#5C6866] mt-0.5">{swatch.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#123C35]">Typographie &amp; chiffres FCFA</h2>
          <Card className="space-y-5">
            <div className="space-y-1 pb-4 border-b border-[#E2E0D8]">
              <p className="text-xs text-[#5C6866]">Inter · Display 600</p>
              <p className="text-3xl font-semibold tracking-[-0.03em] text-[#123C35]">
                Livraison urbaine rapide à Dakar
              </p>
            </div>
            <div className="space-y-1 pb-4 border-b border-[#E2E0D8]">
              <p className="text-xs text-[#5C6866]">Inter · Corps 400 (15px)</p>
              <p className="text-[15px] text-[#222B2A] leading-relaxed max-w-2xl">
                Chaque commande de colis relie une boutique partenaire à un conducteur vérifié entre Cambérène 2, Yoff et les Parcelles Assainies.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-[#5C6866]">Tarif intra-zone</p>
                <p className="text-xl font-semibold text-[#123C35] tabular-nums mt-0.5">
                  {formatFcfa(1000)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5C6866]">Tarif inter-zone express</p>
                <p className="text-xl font-semibold text-[#123C35] tabular-nums mt-0.5">
                  {formatFcfa(2000)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5C6866]">Référence monospace</p>
                <p className="text-xl font-mono font-medium text-[#123C35] tabular-nums mt-0.5">
                  NK-2601
                </p>
              </div>
            </div>
          </Card>
        </section>

        {/* Controls */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#123C35]">Boutons, champs &amp; filtres</h2>
          <Card className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary">Action principale</Button>
              <Button variant="lime">Accent lime</Button>
              <Button variant="secondary">Action secondaire</Button>
              <Button variant="ghost">Discrète</Button>
              <Button variant="danger">Annuler</Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#E2E0D8]">
              <Input
                label="Rechercher un colis"
                placeholder="Ex. NK-2601, Yoff..."
                value={sampleText}
                onChange={(e) => setSampleText(e.target.value)}
                leadingIcon={<Search className="h-4 w-4" />}
              />
              <Select
                label="Zone pilote"
                options={[
                  { value: 'camberene-2', label: 'Cambérène 2' },
                  { value: 'yoff', label: 'Yoff' },
                  { value: 'parcelles-assainies', label: 'Parcelles Assainies' },
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E2E0D8]">
              <SegmentedControl
                ariaLabel="Exemple de filtre segmenté"
                value={segment}
                onChange={setSegment}
                options={[
                  { value: 'toutes', label: 'Toutes', count: 6 },
                  { value: 'standard', label: 'Standard', count: 3 },
                  { value: 'express', label: 'Express', count: 3 },
                ]}
              />
              <div className="flex flex-wrap items-center gap-4">
                <StatusText label="Livrée" tone="success" />
                <StatusText label="En livraison" tone="info" />
                <StatusText label="En attente" tone="warning" />
                <StatusText label="Annulée" tone="danger" />
              </div>
            </div>
          </Card>
        </section>

        {/* KPIs, Avatars & Empty State */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatBlock
              label="Courses du jour (exemple)"
              value="18"
              context="Zone Dakar Nord"
              tone="forest"
            />
            <StatBlock
              label="Montant moyen (exemple)"
              value={formatFcfa(1550)}
              context="Colis commercial"
            />
            <Card className="sm:col-span-2 flex flex-wrap items-center gap-4">
              <Avatar
                src={MERCHANT_AVATAR_PATH}
                alt="Portrait commerçante"
                initials="NF"
                size="lg"
              />
              <Avatar alt="Conducteur Mamadou Diallo" initials="MD" size="lg" tone="forest" />
              <Avatar alt="Administrateur NIOKO" initials="AD" size="lg" tone="lime" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#123C35]">
                  Avatars avec repli monogramme
                </p>
                <p className="text-xs text-[#5C6866] flex items-center gap-1.5 mt-0.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#16794F]" aria-hidden="true" />
                  <span>Aucun cadre d’image cassé possible</span>
                </p>
              </div>
            </Card>
          </div>
          <div className="lg:col-span-5">
            <EmptyState
              icon={<Package className="h-5 w-5" />}
              title="Aucun résultat trouvé"
              description="Exemple d’état vide clair lorsque les filtres ne retournent aucune livraison."
              actionLabel="Réinitialiser"
              onAction={() => {
                setSegment('toutes');
                setSampleText('');
              }}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
