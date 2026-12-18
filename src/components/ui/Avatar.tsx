import { useState } from 'react';

interface AvatarProps {
  src?: string;
  alt: string;
  initials: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'forest' | 'lime' | 'neutral';
}

const SIZE_CLASSES = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-base',
};

const TONE_CLASSES = {
  forest: 'bg-[#123C35] text-[#B9F36B]',
  lime: 'bg-[#B9F36B] text-[#123C35]',
  neutral: 'bg-[#E9E7DF] text-[#123C35]',
};

export function Avatar({
  src,
  alt,
  initials,
  size = 'md',
  tone = 'forest',
}: AvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);

  if (src && !imageFailed) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImageFailed(true)}
        className={`${SIZE_CLASSES[size]} rounded-full object-cover shrink-0 border border-[#E2E0D8]`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`${SIZE_CLASSES[size]} ${TONE_CLASSES[tone]} rounded-full font-semibold flex items-center justify-center shrink-0 select-none`}
    >
      {initials.slice(0, 2).toUpperCase()}
    </div>
  );
}
