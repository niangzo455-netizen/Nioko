import { Component, type ErrorInfo, type ReactNode } from 'react';
import { reportAppError } from './AppError';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Une erreur d’affichage est survenue.',
    };
  }

  public override componentDidCatch(error: Error, info: ErrorInfo): void {
    reportAppError(error, `ErrorBoundary:${info.componentStack ?? 'unknown'}`);
  }

  private handleReload = (): void => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-[#F5F4EF] px-6 py-16 text-[#222B2A] flex items-center justify-center">
          <div className="max-w-md w-full rounded-[20px] bg-white border border-[#E2E0D8] p-8">
            <p className="text-xs font-medium text-[#B4322B] mb-2">Incident d’interface</p>
            <h1 className="text-xl font-semibold text-[#123C35] mb-3">
              Impossible d’afficher cette vue
            </h1>
            <p className="text-sm text-[#5C6866] leading-relaxed mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full h-11 rounded-xl bg-[#123C35] text-white text-sm font-medium hover:bg-[#1B5249] transition-colors cursor-pointer"
            >
              Recharger l’application
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
