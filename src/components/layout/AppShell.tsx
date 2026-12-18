import type { ReactNode } from 'react';
import { ArrowLeft, LogOut, type LucideIcon } from 'lucide-react';
import { NiokoLogo } from '../ui/NiokoLogo';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import { useAuth } from '@/src/modules/auth/AuthContext';
import type { WorkspaceId } from '@/src/types';

export interface WorkspaceNavItem {
  id: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
}

interface AppShellProps {
  workspaceLabel: string;
  workspaceId: WorkspaceId;
  navItems: WorkspaceNavItem[];
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  onSwitchWorkspace: (workspace: WorkspaceId) => void;
  userSummary: {
    name: string;
    subtitle: string;
  };
  children: ReactNode;
  sidebarFooter?: ReactNode;
  topBarAction?: ReactNode;
}

/**
 * Structure responsive multi-espaces :
 * - Desktop (lg+) : barre latérale 256px + en-tête sobre + zone principale généreuse.
 * - Mobile (<lg) : barre haute 52px + barre basse tactile 60px (cumul <= 15% de 844px).
 */
export function AppShell({
  workspaceLabel,
  workspaceId,
  navItems,
  activeTab,
  onSelectTab,
  onSwitchWorkspace,
  userSummary,
  children,
  sidebarFooter,
  topBarAction,
}: AppShellProps) {
  const { signOut } = useAuth();
  const mobileItems = navItems.slice(0, 4);

  const handleSignOut = () => {
    void signOut().then(() => {
      onSwitchWorkspace('home');
    });
  };

  return (
    <div className="min-h-screen bg-[#F5F4EF] text-[#222B2A] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[#123C35] text-white border-r border-[#0C2A25]">
        <div className="px-6 pt-6 pb-5 border-b border-white/10">
          <button
            type="button"
            onClick={() => onSwitchWorkspace('home')}
            className="text-left cursor-pointer"
            aria-label="Retour à l’accueil NIOKO"
          >
            <NiokoLogo tone="light" size="md" />
          </button>
          <p className="mt-2.5 text-xs text-[#C6DCD7]">{workspaceLabel}</p>
        </div>

        <nav
          aria-label={`Navigation ${workspaceLabel}`}
          className="flex-1 px-3 py-5 space-y-1 overflow-y-auto"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full min-h-[44px] px-3.5 rounded-[12px] flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer text-left ${
                  active
                    ? 'bg-[#B9F36B] text-[#123C35]'
                    : 'text-[#E3EFEC] hover:bg-white/10'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="px-4 py-4 border-t border-white/10 space-y-3">
          {sidebarFooter}
          <div className="pt-2 border-t border-white/10">
            <p className="text-xs font-semibold text-white truncate">
              {userSummary.name}
            </p>
            <p className="text-xs text-[#B6D1CB] truncate">{userSummary.subtitle}</p>
          </div>
          <div className="flex items-center gap-1 pt-1">
            {(
              [
                { id: 'merchant', label: 'Commerçant' },
                { id: 'courier', label: 'Conducteur' },
                { id: 'admin', label: 'Admin' },
              ] as const
            ).map((space) => (
              <button
                key={space.id}
                type="button"
                onClick={() => onSwitchWorkspace(space.id)}
                className={`flex-1 min-h-[34px] rounded-[8px] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap px-1 ${
                  workspaceId === space.id
                    ? 'bg-white/18 text-[#B9F36B]'
                    : 'text-[#C6DCD7] hover:bg-white/10'
                }`}
              >
                {space.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full min-h-[38px] rounded-[10px] border border-white/15 text-xs font-medium text-[#E3EFEC] hover:bg-white/10 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Mobile Top Bar (52px) / Desktop Top Bar */}
        <header className="sticky top-0 z-30 h-[52px] lg:h-[68px] bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E2E0D8] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onSwitchWorkspace('home')}
              aria-label="Retour au portail NIOKO"
              className="lg:hidden min-h-[40px] min-w-[40px] -ml-2 rounded-[10px] flex items-center justify-center text-[#123C35] hover:bg-[#123C35]/6 cursor-pointer shrink-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="text-sm lg:text-base font-semibold text-[#123C35] truncate">
                {workspaceLabel}
              </p>
              <p className="hidden lg:block text-xs text-[#5C6866] truncate">
                Dakar · Cambérène 2, Yoff &amp; Parcelles Assainies
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:block">
              <PWAInstallButton compact />
            </div>
            {topBarAction}
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Déconnexion"
              title="Déconnexion"
              className="lg:hidden min-h-[38px] min-w-[38px] rounded-[10px] border border-[#E2E0D8] bg-white text-[#123C35] hover:border-[#123C35]/40 transition-colors flex items-center justify-center cursor-pointer shrink-0"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onSwitchWorkspace('home')}
              className="hidden lg:inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[10px] border border-[#E2E0D8] bg-white text-xs font-medium text-[#222B2A] hover:border-[#123C35]/40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Changer d’espace
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 lg:py-8">
          <div className="nioko-enter">{children}</div>
        </main>

        {/* Mobile Bottom Tab Bar (60px height — thumb reach zone) */}
        <nav
          aria-label="Navigation mobile"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[62px] pb-safe bg-[#FAF9F6]/95 backdrop-blur-md border-t border-[#E2E0D8] grid grid-cols-4 items-center px-1"
        >
          {mobileItems.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-[10px] transition-colors cursor-pointer ${
                  active ? 'text-[#123C35] font-semibold' : 'text-[#5C6866]'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="text-[11px] leading-none truncate max-w-[82px]">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
