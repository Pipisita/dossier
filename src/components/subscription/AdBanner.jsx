import { useAuth } from '../../context/AuthContext';

export function AdBanner({ onOpenPlus }) {
  const { isPlus } = useAuth();

  if (isPlus) return null;

  return (
    <div className="bg-[var(--paper-surface)]/8 border border-[var(--border-shell)] rounded-[24px] p-3.5 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--paper-surface)]/12 text-[var(--text-shell-muted)] lowercase">
            ad · free plan
          </span>
        </div>
        <p className="text-xs text-[var(--text-shell)] lowercase truncate">
          quitá los anuncios y desbloqueá todas las paletas
        </p>
      </div>

      <button
        onClick={onOpenPlus}
        className="shrink-0 bg-[var(--folder-surface)] text-[var(--ink-primary)] text-[11px] font-semibold px-3 py-1.5 rounded-full lowercase hover:opacity-90 cursor-pointer"
      >
        dossier+ ✦
      </button>
    </div>
  );
}