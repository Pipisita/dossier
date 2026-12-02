export function FolderCard({ tabLabel, title, subtitle, action, children }) {
  return (
    <section className="relative pt-2">
      <div className="flex justify-between items-end pr-1">
        {/* Pestaña alineada al ras y superpuesta 1px para evitar cortes */}
        <div className="min-w-[135px] h-7 bg-[var(--folder-surface)] paper-texture rounded-t-2xl px-4 flex items-center gap-2 -mb-px relative z-10">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--ink-primary)]/40" />
          <span className="font-pixel text-xs text-[var(--ink-primary)] lowercase tracking-tight">
            {tabLabel}
          </span>
        </div>

        {/* Botón cápsula a la derecha */}
        {action && <div className="mb-1.5">{action}</div>}
      </div>

      {/* Cuerpo de la carpeta con esquina superior izquierda recta para continuar la pestaña */}
      <div className="bg-[var(--folder-surface)] paper-texture text-[var(--ink-primary)] rounded-[28px] rounded-tl-none p-4 shadow-[0_12px_32px_rgba(0,0,0,0.18)]">
        {(title || subtitle) && (
          <div className="flex justify-between items-baseline pb-2.5 mb-3 border-b border-[var(--ink-primary)]/10">
            {title && (
              <h2 className="font-semibold text-base lowercase tracking-tight">
                {title}
              </h2>
            )}
            {subtitle && (
              <span className="font-pixel text-xs text-[var(--ink-secondary)] lowercase">
                {subtitle}
              </span>
            )}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}