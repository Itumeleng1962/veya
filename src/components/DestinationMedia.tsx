import { useState } from 'react';

interface DestinationMediaProps {
  src: string;
  alt: string;
  subtitle?: string;
  className?: string;
  priority?: boolean;
}

export function DestinationMedia({
  src,
  alt,
  subtitle,
  className = '',
  priority = false,
}: DestinationMediaProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-[#1e302c] ${className}`}>
      {!loaded && !failed && (
        <div
          className="skeleton-shimmer absolute inset-0 bg-[#314b45]"
          aria-hidden="true"
        />
      )}

      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out ${
            loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.03]'
          }`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1e302c] to-[#283e39] p-6 text-center text-[#e2e6cf]">
          {subtitle && (
            <span className="font-mono-tabular text-[11px] tracking-widest text-[#79aba1]">
              {subtitle}
            </span>
          )}
          <span className="mt-2 font-display text-xl font-semibold">{alt}</span>
        </div>
      )}
    </div>
  );
}
