import type { ReactNode } from 'react';

interface SectionHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  kicker?: string;
}

export function SectionHeader({
  title,
  description,
  action,
  kicker,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div className="min-w-0">
        {kicker ? (
          <p className="text-xs font-medium text-[#5C6866] mb-1">{kicker}</p>
        ) : null}
        <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#123C35]">
          {title}
        </h2>
        {description ? (
          <p className="text-sm text-[#5C6866] mt-1 max-w-2xl">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
