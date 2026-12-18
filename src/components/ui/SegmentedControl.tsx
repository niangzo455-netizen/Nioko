export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-1 p-1 rounded-[14px] bg-[#EAE8E0] overflow-x-auto max-w-full"
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            className={`min-h-[38px] px-3.5 rounded-[10px] text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer flex items-center gap-1.5 ${
              isActive
                ? 'bg-[#123C35] text-white'
                : 'text-[#222B2A] hover:bg-white/60'
            }`}
          >
            <span>{option.label}</span>
            {typeof option.count === 'number' ? (
              <span
                className={`tabular-nums ${
                  isActive ? 'text-[#B9F36B]' : 'text-[#5C6866]'
                }`}
              >
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
