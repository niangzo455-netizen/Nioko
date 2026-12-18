import type { InputHTMLAttributes, ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  errorText?: string;
  leadingIcon?: ReactNode;
}

export function Input({
  id,
  label,
  helperText,
  errorText,
  leadingIcon,
  className = '',
  ...props
}: InputProps) {
  const inputId = id ?? props.name;

  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label htmlFor={inputId} className="text-xs font-medium text-[#222B2A]">
          {label}
        </label>
      ) : null}
      <div className="relative flex items-center">
        {leadingIcon ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 text-[#5C6866] flex items-center"
          >
            {leadingIcon}
          </span>
        ) : null}
        <input
          id={inputId}
          className={`w-full min-h-[44px] rounded-[12px] bg-white border border-[#E2E0D8] px-3.5 text-sm text-[#222B2A] placeholder:text-[#7D8886] transition-colors hover:border-[#CFCBC0] focus:border-[#123C35] focus:outline-none ${leadingIcon ? 'pl-10' : ''} ${errorText ? 'border-[#B4322B]' : ''} ${className}`}
          {...props}
        />
      </div>
      {errorText ? (
        <p className="text-xs text-[#B4322B]">{errorText}</p>
      ) : helperText ? (
        <p className="text-xs text-[#5C6866]">{helperText}</p>
      ) : null}
    </div>
  );
}
