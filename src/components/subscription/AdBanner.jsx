import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export function AdBanner({ onOpenPlus }) {
  const { isPlus } = useAuth();
  const { lang } = useLanguage();

  if (isPlus) return null;

  return (
    <div className="bg-[var(--paper-surface)]/8 border border-[var(--border-shell)] rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-[9px] font-mono-tech uppercase px-1.5 py-0.5 rounded bg-[var(--paper-surface)]/12 text-[var(--text-shell-muted)] shrink-0">
          {lang === 'es' ? 'anuncio' : 'ad'}
        </span>
        <p className="text-[11px] text-[var(--text-shell-muted)] lowercase truncate">
          {lang === 'es'
            ? 'eliminá anuncios y desbloqueá fotos ilimitadas'
            : 'remove ads & unlock unlimited photos'}
        </p>
      </div>

      <button
        type="button"
        onClick={onOpenPlus}
        className="shrink-0 text-[10px] font-semibold bg-[var(--folder-surface)] text-[var(--ink-primary)] px-2.5 py-1 rounded-full lowercase cursor-pointer hover:opacity-90"
      >
        {lang === 'es' ? 'quitar anuncios ✦' : 'remove ads ✦'}
      </button>
    </div>
  );
}