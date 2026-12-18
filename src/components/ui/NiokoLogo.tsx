interface NiokoLogoProps {
  tone?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

export function NiokoLogo({ tone = 'dark', size = 'md' }: NiokoLogoProps) {
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';
  const textColor = tone === 'light' ? 'text-white' : 'text-[#123C35]';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        className={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="10"
          fill={tone === 'light' ? '#B9F36B' : '#123C35'}
        />
        <path
          d="M11 29V11H16L24 22.5V11H29V29H24L16 17.5V29H11Z"
          fill={tone === 'light' ? '#123C35' : '#B9F36B'}
        />
        <rect
          x="24"
          y="11"
          width="5"
          height="5"
          rx="1"
          fill={tone === 'light' ? '#123C35' : '#F5F4EF'}
        />
      </svg>
      <span className={`font-semibold tracking-[-0.03em] ${textSize} ${textColor}`}>
        NIOKO
      </span>
    </span>
  );
}
