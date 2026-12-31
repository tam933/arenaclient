import { useRef } from 'react';

export function OtpInput({ value = '', onChange, disabled = false, length = 6 }) {
  const inputRefs = useRef([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] || '');

  const focusAt = (idx) => {
    const clamped = Math.max(0, Math.min(length - 1, idx));
    inputRefs.current[clamped]?.focus();
  };

  const handleChange = (idx, raw) => {
    const clean = String(raw).replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[idx] = '';
      onChange(next.join(''));
      return;
    }

    // Handle multi-digit paste or mobile autofill inside a single input
    if (clean.length > 1) {
      const next = [...digits];
      for (let i = 0; i < clean.length && idx + i < length; i++) {
        next[idx + i] = clean[i];
      }
      onChange(next.join(''));
      focusAt(idx + clean.length);
      return;
    }

    const next = [...digits];
    next[idx] = clean[0];
    onChange(next.join(''));
    if (idx < length - 1) focusAt(idx + 1);
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      e.preventDefault();
      const next = [...digits];
      next[idx - 1] = '';
      onChange(next.join(''));
      focusAt(idx - 1);
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      focusAt(idx - 1);
    } else if (e.key === 'ArrowRight' && idx < length - 1) {
      e.preventDefault();
      focusAt(idx + 1);
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData?.getData('text') || '';
    const clean = pasted.replace(/\D/g, '').slice(0, length);
    if (clean) {
      e.preventDefault();
      onChange(clean);
      focusAt(Math.min(clean.length, length - 1));
    }
  };

  return (
    <div className="grid grid-cols-6 gap-2 sm:gap-2.5" onPaste={handlePaste}>
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputRefs.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={idx === 0 ? 'one-time-code' : 'off'}
          maxLength={length}
          disabled={disabled}
          value={digit}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          aria-label={`Digit ${idx + 1} of ${length}`}
          className="font-mono-num h-12 w-full rounded-xl border border-white/14 bg-[#070707] text-center text-xl font-bold text-white transition focus:border-[#E50914] focus:outline-none focus:ring-3 focus:ring-[#E50914]/20 disabled:opacity-50 sm:h-14 sm:text-2xl"
        />
      ))}
    </div>
  );
}
