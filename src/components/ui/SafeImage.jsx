import { useEffect, useState } from 'react';
import { Dumbbell } from 'lucide-react';

export function SafeImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  fallbackSrc = '/images/hero-gym.jpg',
}) {
  const [stage, setStage] = useState('primary'); // 'primary' | 'fallback' | 'empty'

  useEffect(() => {
    setStage(src ? 'primary' : fallbackSrc ? 'fallback' : 'empty');
  }, [src, fallbackSrc]);

  const activeSrc = stage === 'primary' ? src : stage === 'fallback' ? fallbackSrc : '';

  if (!activeSrc || stage === 'empty') {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#161b24] to-[#0b0d12] text-white/25 ${className}`}
        aria-label={alt}
      >
        <Dumbbell className="h-9 w-9" />
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      onError={() => {
        if (stage === 'primary' && fallbackSrc && fallbackSrc !== src) {
          setStage('fallback');
        } else {
          setStage('empty');
        }
      }}
      className={className}
    />
  );
}
