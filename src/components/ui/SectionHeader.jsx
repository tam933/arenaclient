export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  dark = true,
  as = 'h2',
  className = '',
}) {
  const alignCls = align === 'center' ? 'mx-auto text-center items-center' : 'items-start text-left';
  const Heading = as === 'h1' ? 'h1' : 'h2';
  return (
    <div className={`flex max-w-3xl flex-col gap-3 ${alignCls} ${className}`}>
      {eyebrow && (
        <span className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF5C64]">
          <span className="h-[2px] w-6 rounded-full bg-[#E50914]" />
          {eyebrow}
        </span>
      )}
      <Heading
        className={`font-display text-4xl font-extrabold tracking-tight leading-[1.02] sm:text-5xl md:text-6xl ${
          dark ? 'text-white' : 'text-[#09090B]'
        }`}
      >
        {title}
      </Heading>
      {subtitle && (
        <p
          className={`max-w-2xl text-base leading-relaxed sm:text-[17px] ${
            dark ? 'text-[#A1A1AA]' : 'text-[#52525B]'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
