import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Navigation,
  XCircle,
} from 'lucide-react';

export type StatusTone = 'neutral' | 'info' | 'warning' | 'success' | 'danger';

interface StatusTextProps {
  label: string;
  tone: StatusTone;
  withIcon?: boolean;
}

const TONE_COLOR: Record<StatusTone, string> = {
  neutral: 'text-[#5C6866]',
  info: 'text-[#1E5A7A]',
  warning: 'text-[#A66509]',
  success: 'text-[#16794F]',
  danger: 'text-[#B4322B]',
};

/**
 * Indicateur de statut typographique épuré (sans capsule/pilule statique).
 * Associe toujours une icône sémantique à un libellé texte explicite.
 */
export function StatusText({ label, tone, withIcon = true }: StatusTextProps) {
  const Icon =
    tone === 'success'
      ? CheckCircle2
      : tone === 'warning'
        ? Clock3
        : tone === 'danger'
          ? XCircle
          : tone === 'info'
            ? Navigation
            : AlertCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${TONE_COLOR[tone]}`}
    >
      {withIcon ? <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : null}
      <span>{label}</span>
    </span>
  );
}
