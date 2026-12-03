export function FolderCard({ tabLabel, title, subtitle, action, children }) {
  return (
    <section className="relative">
      <div className="flex items-end justify-between pr-1 relative z-10 -mb-px">
        <div className="bg-[var(--folder-surface)] paper-texture text-[var(--ink-primary)] px-4 pt-2 pb-2 rounded-t-[20px] inline-flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--ink-primary)]/45" />
          <span className="text-[11px] font-semibold lowercase tracking-tight">
            {tabLabel}
          </span>
          {subtitle && (
            <span className="text-[10px] text-[var(--ink-secondary)] tabular-nums lowercase">
              · {subtitle}
            </span>
          )}
        </div>

        {action && <div className="pb-2">{action}</div>}
      </div>

      <div className="bg-[var(--folder-surface)] paper-texture text-[var(--ink-primary)] rounded-b-[28px] rounded-tr-[28px] p-4 shadow-[0_12px_30px_rgba(0,0,0,0.16)]">
        {title && (
          <h2 className="text-base font-bold lowercase tracking-tight mb-3">
            {title}
          </h2>
        )}
        {children}
      </div>
    </section>
  );
}