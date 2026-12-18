import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'lime' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#123C35] text-white hover:bg-[#1B5249] active:scale-[0.99] disabled:bg-[#CFCBC0] disabled:text-[#5C6866]',
  lime:
    'bg-[#B9F36B] text-[#123C35] hover:bg-[#A8E854] active:scale-[0.99] disabled:bg-[#E2E0D8] disabled:text-[#5C6866]',
  secondary:
    'bg-white text-[#222B2A] border border-[#E2E0D8] hover:border-[#123C35]/40 hover:bg-[#FAF9F6] active:scale-[0.99]',
  ghost:
    'bg-transparent text-[#222B2A] hover:bg-[#123C35]/6 active:scale-[0.99]',
  danger:
    'bg-[#FBE9E8] text-[#B4322B] hover:bg-[#f6d9d7] active:scale-[0.99]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-3.5 text-xs gap-1.5 rounded-[10px]',
  md: 'min-h-[44px] px-5 text-sm gap-2 rounded-[12px]',
  lg: 'min-h-[48px] px-6 text-sm gap-2 rounded-[14px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  type = 'button',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center font-medium whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
