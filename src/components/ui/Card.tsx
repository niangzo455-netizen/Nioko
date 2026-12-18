import type { HTMLAttributes, ReactNode } from 'react';

type CardTone = 'surface' | 'ivory' | 'forest';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const TONE_CLASSES: Record<CardTone, string> = {
  surface: 'bg-white border border-[#E2E0D8] text-[#222B2A]',
  ivory: 'bg-[#FAF9F6] border border-[#E2E0D8] text-[#222B2A]',
  forest: 'bg-[#123C35] text-white border border-[#123C35]',
};

const PADDING_CLASSES = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function Card({
  tone = 'surface',
  padding = 'md',
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-[20px] ${TONE_CLASSES[tone]} ${PADDING_CLASSES[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
