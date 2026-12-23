import { useEffect, useState } from 'react';
import { Dumbbell } from 'lucide-react';
import { resolveAssetUrl } from '../../api/client.js';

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

  const resolvedSrc = resolveAssetUrl(src);
  const activeSrc = stage === 'primary' ? resolvedSrc : stage === 'fallback' ? fallbackSrc : '';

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
        if (stage === 'primary' && fallbackSrc && fallbackSrc !== resolvedSrc) {
          setStage('fallback');
        } else {
          setStage('empty');
        }
      }}
      className={className}
    />
  );
}
