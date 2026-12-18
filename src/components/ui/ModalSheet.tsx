import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Feuille coulissante mobile (bottom sheet) / panneau latéral desktop.
 */
export function ModalSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: ModalSheetProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-label="Fermer le panneau"
        onClick={onClose}
        className="fixed inset-0 bg-[#123C35]/35 backdrop-blur-[2px] cursor-pointer"
      />
      <div className="relative z-10 w-full max-h-[90vh] md:max-h-none md:h-full md:max-w-lg bg-[#FAF9F6] rounded-t-[24px] md:rounded-t-none md:rounded-l-[24px] border-t md:border-t-0 md:border-l border-[#E2E0D8] flex flex-col overflow-hidden nioko-enter">
        <div className="md:hidden w-10 h-1 rounded-full bg-[#CFCBC0] mx-auto mt-3 shrink-0" />
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-4 pb-4 border-b border-[#E2E0D8] bg-white">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[#123C35] truncate">{title}</h2>
            {subtitle ? (
              <p className="text-xs text-[#5C6866] mt-0.5">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="min-h-[40px] min-w-[40px] rounded-[10px] border border-[#E2E0D8] flex items-center justify-center text-[#222B2A] hover:bg-[#F5F4EF] transition-colors cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5">{children}</div>
        {footer ? (
          <div className="px-5 sm:px-6 py-4 bg-white border-t border-[#E2E0D8] pb-safe">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
