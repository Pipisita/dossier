import { useTheme } from '../../context/ThemeContext';

export function AppShell({
  badgeText,
  streakCount = 12,
  onOpenSettings,
  children,
  bottomNav,
}) {
  const { themeId, toggleQuickTheme } = useTheme();

  const todayFormatted = new Date()
    .toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
    .toLowerCase();

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-shell)] transition-colors duration-300 flex justify-center">
      <main className="w-full max-w-[430px] min-h-screen bg-[var(--bg-shell)] sm:rounded-[44px] sm:my-4 sm:min-h-[840px] sm:border sm:border-[var(--border-shell)] sm:shadow-[0_24px_70px_rgba(0,0,0,0.45)] px-4 pt-6 pb-32 relative overflow-hidden">
        {/* TOP HEADER */}
        <header className="mb-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-[var(--folder-surface)] text-[var(--ink-primary)] flex items-center justify-center text-xs font-semibold shadow-sm select-none">
                ^._.^
              </div>
              <div>
                <p className="text-xs text-[var(--text-shell-muted)] lowercase">
                  {todayFormatted}
                </p>
                <p className="text-xs font-semibold tabular-nums text-[var(--text-shell)] lowercase">
                  {streakCount}d streak ✦
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={toggleQuickTheme}
                title="cambiar modo claro / oscuro"
                className="w-8 h-8 rounded-full border border-[var(--border-shell)] bg-[var(--paper-surface)]/10 flex items-center justify-center text-xs hover:scale-105 transition-transform cursor-pointer"
              >
                {themeId === 'monoLight' || themeId === 'petalEspresso' ? '☾' : '☀'}
              </button>

              <button
                onClick={onOpenSettings}
                title="configuración"
                className="w-8 h-8 rounded-full border border-[var(--border-shell)] bg-[var(--paper-surface)]/10 flex items-center justify-center text-xs hover:scale-105 transition-transform cursor-pointer"
              >
                ⚙
              </button>

              <span className="bg-[var(--folder-surface)] text-[var(--ink-primary)] text-xs font-semibold tabular-nums px-3 py-1.5 rounded-full lowercase shadow-sm">
                {badgeText}
              </span>
            </div>
          </div>

          <div className="flex items-baseline justify-between">
            <h1 className="text-4xl font-semibold tracking-[-0.03em] lowercase text-[var(--text-shell)] leading-none">
              dossier<span className="font-editorial italic font-normal">.</span>
            </h1>
            <span className="font-mono-tech text-[10px] text-[var(--text-shell-muted)]">
              („• ֊ •„)♡
            </span>
          </div>
        </header>

        <div className="space-y-4">{children}</div>

        {bottomNav}
      </main>
    </div>
  );
}