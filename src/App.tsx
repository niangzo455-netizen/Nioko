import { useEffect, useState } from 'react';
import { ErrorBoundary } from './services/errors/ErrorBoundary';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { LandingPortal } from './modules/home/LandingPortal';
import { MerchantSpace } from './modules/merchants/MerchantSpace';
import { CourierSpace } from './modules/couriers/CourierSpace';
import { AdminSpace } from './modules/admin/AdminSpace';
import { DesignSystemView } from './modules/design-system/DesignSystemView';
import type { WorkspaceId } from './types';

const VALID_WORKSPACES: WorkspaceId[] = [
  'home',
  'merchant',
  'courier',
  'admin',
  'design-system',
];

function readWorkspaceFromHash(): WorkspaceId {
  const hash = window.location.hash.replace(/^#\/?/, '') as WorkspaceId;
  return VALID_WORKSPACES.includes(hash) ? hash : 'home';
}

export default function App() {
  const [workspace, setWorkspace] = useState<WorkspaceId>(() =>
    typeof window !== 'undefined' ? readWorkspaceFromHash() : 'home'
  );

  useEffect(() => {
    const handleHashChange = () => {
      setWorkspace(readWorkspaceFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleSelectWorkspace = (next: WorkspaceId) => {
    setWorkspace(next);
    window.location.hash = next === 'home' ? '' : `#/${next}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <ErrorBoundary>
      <OfflineIndicator />
      {workspace === 'home' ? (
        <LandingPortal onSelectWorkspace={handleSelectWorkspace} />
      ) : null}
      {workspace === 'merchant' ? (
        <MerchantSpace onSwitchWorkspace={handleSelectWorkspace} />
      ) : null}
      {workspace === 'courier' ? (
        <CourierSpace onSwitchWorkspace={handleSelectWorkspace} />
      ) : null}
      {workspace === 'admin' ? (
        <AdminSpace onSwitchWorkspace={handleSelectWorkspace} />
      ) : null}
      {workspace === 'design-system' ? (
        <DesignSystemView onSelectWorkspace={handleSelectWorkspace} />
      ) : null}
    </ErrorBoundary>
  );
}
