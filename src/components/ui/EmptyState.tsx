import type { ReactNode } from 'react';
import { Button } from './Button';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="rounded-[20px] bg-white border border-[#E2E0D8] px-6 py-12 text-center flex flex-col items-center">
      <div
        aria-hidden="true"
        className="h-12 w-12 rounded-[14px] bg-[#F5F4EF] text-[#123C35] flex items-center justify-center mb-4"
      >
        {icon}
      </div>
      <h3 className="text-base font-semibold text-[#123C35] mb-1.5">{title}</h3>
      <p className="text-sm text-[#5C6866] max-w-sm leading-relaxed mb-5">
        {description}
      </p>
      {actionLabel && onAction ? (
        <Button variant="secondary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
