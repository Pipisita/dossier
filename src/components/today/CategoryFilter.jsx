import { useLanguage } from '../../context/LanguageContext';

export function CategoryFilter({
  selectedCategory,
  onSelectCategory,
  lowBatteryMode,
  onToggleLowBattery,
}) {
  const { t } = useLanguage();

  const categories = [
    { id: 'ALL', label: t('catAll') },
    { id: 'HEALTH', label: t('catHealth') },
    { id: 'STUDY', label: t('catStudy') },
    { id: 'GYM', label: t('catGym') },
    { id: 'NIGHT', label: t('catNight') },
  ];

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
      <button
        type="button"
        onClick={onToggleLowBattery}
        className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] border transition-all lowercase cursor-pointer ${
          lowBatteryMode
            ? 'bg-[var(--folder-surface)] text-[var(--ink-primary)] border-[var(--folder-surface)] font-semibold'
            : 'bg-transparent text-[var(--text-shell-muted)] border-[var(--border-shell)] hover:text-[var(--text-shell)]'
        }`}
      >
        ⚡ {t('lowBattery')}
      </button>

      {categories.map((cat) => {
        const active = selectedCategory === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.id)}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-[11px] border transition-all lowercase cursor-pointer ${
              active
                ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--paper-surface)] font-semibold'
                : 'bg-transparent text-[var(--text-shell-muted)] border-[var(--border-shell)] hover:text-[var(--text-shell)]'
            }`}
          >
            {cat.label}
          </button>
        );
      })}
    </div>
  );
}