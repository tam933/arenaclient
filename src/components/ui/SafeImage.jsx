import { useEffect, useRef, useState } from 'react';
import { Dumbbell } from 'lucide-react';
import { resolveAssetUrl } from '../../api/client.js';

export function SafeImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  fetchPriority,
  fallbackSrc = '/images/hero-gym.jpg',
}) {
  const imgRef = useRef(null);
  const [stage, setStage] = useState('primary'); // 'primary' | 'fallback' | 'empty'
  const [loaded, setLoaded] = useState(false);

  const resolvedSrc = resolveAssetUrl(src);
  const activeSrc = stage === 'primary' ? resolvedSrc : stage === 'fallback' ? fallbackSrc : '';

  useEffect(() => {
    setStage(resolvedSrc ? 'primary' : fallbackSrc ? 'fallback' : 'empty');
    setLoaded(false);
  }, [resolvedSrc, fallbackSrc]);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current?.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [activeSrc]);

  if (!activeSrc || stage === 'empty') {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#181818] to-[#0A0A0A] text-white/25 ${className}`}
        aria-label={alt}
      >
        <Dumbbell className="h-9 w-9" />
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={activeSrc}
      alt={alt}
      loading={loading}
      decoding={loading === 'eager' ? 'sync' : 'async'}
      fetchPriority={fetchPriority}
      onLoad={() => setLoaded(true)}
      onError={() => {
        if (stage === 'primary' && fallbackSrc && fallbackSrc !== resolvedSrc) {
          setStage('fallback');
        } else {
          setStage('empty');
        }
      }}
      style={{
        opacity: loaded ? undefined : 0,
        transition: loaded ? 'opacity 280ms ease-out' : undefined,
      }}
      className={className}
    />
  );
}
