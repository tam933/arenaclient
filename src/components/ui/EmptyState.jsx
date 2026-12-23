import { Inbox } from 'lucide-react';

export function EmptyState({ title = 'Nothing here yet', description = '', action = null }) {
  return (
    <div className="arena-card flex flex-col items-center justify-center rounded-2xl border-dashed border-white/[0.12] px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-[#848E9E]">
        <Inbox className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-[#F5F7FA]">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-[#848E9E]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
