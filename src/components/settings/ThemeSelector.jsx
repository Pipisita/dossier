import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { FolderCard } from '../ui/FolderCard';

export function ThemeSelector({ onOpenPlus }) {
  const { themeId, setThemeId, themes } = useTheme();
  const { isPlus } = useAuth();

  const handleSelectTheme = (theme) => {
    if (theme.isPremium && !isPlus) {
      onOpenPlus?.();
      return;
    }
    setThemeId(theme.id);
  };

  return (
    <FolderCard tabLabel="01 // visual system" title="paletas & modos">
      <div className="space-y-2.5">
        {Object.values(themes).map((theme) => {
          const isSelected = themeId === theme.id;
          const isLocked = theme.isPremium && !isPlus;

          return (
            <button
              key={theme.id}
              onClick={() => handleSelectTheme(theme)}
              className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] border-[var(--ink-primary)]'
                  : 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--ink-primary)]/15'
              }`}
            >
              <div className="text-left pr-2">
                <div className="flex items-center gap-1.5">
                  <p className="font-editorial font-semibold text-base leading-tight">
                    {theme.name}
                  </p>
                  {isLocked && (
                    <span className="text-[10px] bg-black/8 px-2 py-0.5 rounded-full font-medium lowercase">
                      dossier+ ✦
                    </span>
                  )}
                </div>
                <p className="font-mono-tech text-[9px] opacity-70 mt-0.5">
                  {theme.code}
                </p>
              </div>

              <div className="flex -space-x-1.5 shrink-0">
                {theme.swatches.map((hex) => (
                  <span
                    key={hex}
                    className="w-5 h-5 rounded-full border border-black/25 shadow-xs"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </FolderCard>
  );
}