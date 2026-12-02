export function PaperNote({ label, withClip = true, children }) {
  return (
    <section className="relative bg-[var(--paper-surface)] paper-texture text-[var(--ink-primary)] p-4 rounded-[28px] shadow-[0_10px_28px_rgba(0,0,0,0.12)] border border-[var(--ink-primary)]/10">
      {withClip && (
        <div className="w-3.5 h-7 border-[1.5px] border-[#71717a] rounded-full absolute -top-2.5 right-7 bg-transparent pointer-events-none" />
      )}

      {label && (
        <div className="mb-2.5 flex items-center justify-between">
          <span className="font-pixel text-xs lowercase tracking-tight text-[var(--ink-secondary)]">
            {label}
          </span>
          <span className="font-mono-tech text-[10px] text-[var(--ink-secondary)]/60">
            ⊹ ࣪ ˖
          </span>
        </div>
      )}

      {children}

      {/* Puntilla sutil Y2K al pie de la nota */}
      <div className="w-full y2k-lace-border mt-3 text-[var(--ink-primary)]" />
    </section>
  );
}