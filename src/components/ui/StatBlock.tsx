interface StatBlockProps {
  label: string;
  value: string;
  context?: string;
  tone?: 'default' | 'forest';
}

export function StatBlock({
  label,
  value,
  context,
  tone = 'default',
}: StatBlockProps) {
  const isForest = tone === 'forest';

  return (
    <div
      className={`rounded-[20px] p-5 border flex flex-col justify-between gap-3 ${
        isForest
          ? 'bg-[#123C35] border-[#123C35] text-white'
          : 'bg-white border-[#E2E0D8] text-[#222B2A]'
      }`}
    >
      <p
        className={`text-xs font-medium ${
          isForest ? 'text-[#D6E5E1]' : 'text-[#5C6866]'
        }`}
      >
        {label}
      </p>
      <p
        className={`text-2xl sm:text-[26px] font-semibold tracking-[-0.03em] tabular-nums leading-tight ${
          isForest ? 'text-[#B9F36B]' : 'text-[#123C35]'
        }`}
      >
        {value}
      </p>
      {context ? (
        <p
          className={`text-xs ${
            isForest ? 'text-[#D6E5E1]/90' : 'text-[#5C6866]'
          }`}
        >
          {context}
        </p>
      ) : null}
    </div>
  );
}
