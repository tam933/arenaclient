import { useEffect, useState } from 'react';
import { Dumbbell } from 'lucide-react';

export function SafeImage({ src, alt, className = '', loading = 'lazy' }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#161b24] to-[#0b0d12] text-white/20 ${className}`}
        aria-label={alt}
      >
        <Dumbbell className="h-9 w-9" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
