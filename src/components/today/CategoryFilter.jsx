const CATEGORIES = ['ALL', 'HEALTH', 'STUDY', 'GYM', 'NIGHT'];

export function CategoryFilter({
  selectedCategory,
  onSelectCategory,
  lowBatteryMode,
  onToggleLowBattery,
}) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
      <button
        onClick={onToggleLowBattery}
        className={`shrink-0 text-[11px] px-3 py-1.5 rounded-full border transition-all lowercase cursor-pointer ${
          lowBatteryMode
            ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--paper-surface)] font-semibold shadow-xs'
            : 'bg-transparent text-[var(--text-shell-muted)] border-[var(--border-shell)] hover:text-[var(--text-shell)]'
        }`}
      >
        {lowBatteryMode ? '⚡ low battery: on' : '⚡ low battery'}
      </button>

      {CATEGORIES.map((cat) => {
        const active = selectedCategory === cat;
        return (
          <button
            key={cat}
            onClick={() => onSelectCategory(cat)}
            className={`shrink-0 text-[11px] px-3.5 py-1.5 rounded-full border transition-all lowercase cursor-pointer ${
              active
                ? 'bg-[var(--folder-surface)] text-[var(--ink-primary)] border-[var(--folder-surface)] font-semibold'
                : 'bg-transparent text-[var(--text-shell-muted)] border-[var(--border-shell)] hover:text-[var(--text-shell)]'
            }`}
          >
            {cat.toLowerCase()}
          </button>
        );
      })}
    </div>
  );
}