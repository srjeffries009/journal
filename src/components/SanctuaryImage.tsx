import { useState } from 'react';

interface SanctuaryImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SanctuaryImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Aether to Root',
}: SanctuaryImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#DFE5DC] via-[#ECEEE9] to-[#D4DDE0] text-[#4F5B51] ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="px-6 text-center">
          <svg
            viewBox="0 0 48 48"
            className="mx-auto mb-3 h-8 w-8 text-[#2B4636]/55"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          >
            <circle cx="24" cy="24" r="18" />
            <path d="M24 6v36M10 30c4-4 9-6 14-6s10 2 14 6" />
          </svg>
          <p className="font-serif text-lg italic">{fallbackTitle}</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
