import type { SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  helperText?: string;
}

export function Select({
  id,
  label,
  options,
  helperText,
  className = '',
  ...props
}: SelectProps) {
  const selectId = id ?? props.name;

  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label htmlFor={selectId} className="text-xs font-medium text-[#222B2A]">
          {label}
        </label>
      ) : null}
      <div className="relative">
        <select
          id={selectId}
          className={`w-full min-h-[44px] appearance-none rounded-[12px] bg-white border border-[#E2E0D8] pl-3.5 pr-10 text-sm text-[#222B2A] transition-colors hover:border-[#CFCBC0] focus:border-[#123C35] focus:outline-none cursor-pointer ${className}`}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5C6866]"
          aria-hidden="true"
        />
      </div>
      {helperText ? <p className="text-xs text-[#5C6866]">{helperText}</p> : null}
    </div>
  );
}
