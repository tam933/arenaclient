export function LoadingState({ label = 'Loading arena data...' }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center gap-4 text-center">
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-full border-2 border-white/[0.08]" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-[#FF5420]" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#848E9E]">{label}</p>
    </div>
  );
}
