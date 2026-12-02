export function BottomNav({ activeTab, onChangeTab }) {
  return (
    <nav className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[404px] bg-[var(--paper-surface)]/95 backdrop-blur-xl border border-[var(--ink-primary)]/10 rounded-full px-5 py-2.5 flex justify-between items-center z-50 shadow-[0_10px_30px_rgba(0,0,0,0.22)]">
      {/* Tab 1: today */}
      <button
        onClick={() => onChangeTab('today')}
        className={`flex flex-col items-center gap-0.5 transition-opacity cursor-pointer ${
          activeTab === 'today' ? 'text-[var(--ink-primary)] opacity-100 font-semibold' : 'text-[var(--ink-secondary)] opacity-60 hover:opacity-100'
        }`}
      >
        <span className="text-sm leading-none">⌂</span>
        <span className="text-[10px] lowercase tracking-tight">today</span>
      </button>

      {/* Tab 2: fitness */}
      <button
        onClick={() => onChangeTab('fitness')}
        className={`flex flex-col items-center gap-0.5 transition-opacity cursor-pointer ${
          activeTab === 'fitness' ? 'text-[var(--ink-primary)] opacity-100 font-semibold' : 'text-[var(--ink-secondary)] opacity-60 hover:opacity-100'
        }`}
      >
        <span className="text-sm leading-none">♡</span>
        <span className="text-[10px] lowercase tracking-tight">body</span>
      </button>

      {/* Botón Central Destacado Estilo iOS (image_262785) */}
      <button
        onClick={() => onChangeTab('today')}
        title="ir a hoy"
        className="w-11 h-11 -my-1 rounded-full bg-[var(--ink-primary)] text-[var(--paper-surface)] flex items-center justify-center text-base shadow-md hover:scale-105 active:scale-95 transition-transform cursor-pointer"
      >
        ✦
      </button>

      {/* Tab 3: mind */}
      <button
        onClick={() => onChangeTab('mind')}
        className={`flex flex-col items-center gap-0.5 transition-opacity cursor-pointer ${
          activeTab === 'mind' ? 'text-[var(--ink-primary)] opacity-100 font-semibold' : 'text-[var(--ink-secondary)] opacity-60 hover:opacity-100'
        }`}
      >
        <span className="text-sm leading-none">☾</span>
        <span className="text-[10px] lowercase tracking-tight">mind</span>
      </button>

      {/* Tab 4: themes */}
      <button
        onClick={() => onChangeTab('themes')}
        className={`flex flex-col items-center gap-0.5 transition-opacity cursor-pointer ${
          activeTab === 'themes' ? 'text-[var(--ink-primary)] opacity-100 font-semibold' : 'text-[var(--ink-secondary)] opacity-60 hover:opacity-100'
        }`}
      >
        <span className="text-sm leading-none">◈</span>
        <span className="text-[10px] lowercase tracking-tight">vibe</span>
      </button>
    </nav>
  );
}