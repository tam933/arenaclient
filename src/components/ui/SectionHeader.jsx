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
        <span className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF8252]">
          <span className="h-[2px] w-6 rounded-full bg-gradient-to-r from-[#FF5420] to-[#FF9B6A]" />
          {eyebrow}
        </span>
      )}
      <Heading
        className={`font-display text-4xl font-extrabold uppercase leading-[0.94] sm:text-5xl md:text-6xl ${
          dark ? 'text-[#F5F7FA]' : 'text-[#0B0D12]'
        }`}
      >
        {title}
      </Heading>
      {subtitle && (
        <p
          className={`max-w-2xl text-base leading-relaxed sm:text-[17px] ${
            dark ? 'text-[#8E98A8]' : 'text-[#4B5260]'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
