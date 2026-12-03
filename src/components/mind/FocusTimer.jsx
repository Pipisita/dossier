import { useState, useEffect } from 'react';
import { FolderCard } from '../ui/FolderCard';
import { storageService } from '../../services/storageService';
import { formatDateKey } from '../../hooks/useHabits';
import { playChimeSound } from '../../utils/soundEffects';
import { useLanguage } from '../../context/LanguageContext';

export function FocusTimer({ userId }) {
  const { t } = useLanguage();
  const todayKey = formatDateKey(new Date());

  const [durationMinutes, setDurationMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [customMinutes, setCustomMinutes] = useState('45');

  const [sessionsByDate, setSessionsByDate] = useState(() =>
    storageService.getForUser(userId, 'dossier_focus_sessions', {})
  );

  useEffect(() => {
    storageService.setForUser(userId, 'dossier_focus_sessions', sessionsByDate);
  }, [userId, sessionsByDate]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          playChimeSound();
          setSessionsByDate((s) => ({
            ...s,
            [todayKey]: (s[todayKey] || 0) + 1,
          }));
          return durationMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, durationMinutes, todayKey]);

  const selectPreset = (mins) => {
    setIsRunning(false);
    setIsCustomOpen(false);
    setDurationMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const handleApplyCustom = (e) => {
    e.preventDefault();
    const parsed = Math.min(180, Math.max(1, Number(customMinutes) || 25));
    setIsRunning(false);
    setDurationMinutes(parsed);
    setSecondsLeft(parsed * 60);
    setIsCustomOpen(false);
  };

  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsDisplay = String(secondsLeft % 60).padStart(2, '0');
  const todaySessions = sessionsByDate[todayKey] || 0;

  return (
    <FolderCard
      tabLabel={t('tabTimer')}
      subtitle={`${todaySessions} ${t('sessionsToday')}`}
    >
      <div className="grid grid-cols-4 gap-1.5 mb-3 text-[11px]">
        {[
          { mins: 25, label: t('focusPreset') },
          { mins: 50, label: t('deepPreset') },
          { mins: 10, label: t('breakPreset') },
        ].map((p) => {
          const active = !isCustomOpen && durationMinutes === p.mins;
          return (
            <button
              key={p.mins}
              type="button"
              onClick={() => selectPreset(p.mins)}
              className={`py-1.5 px-2 rounded-full lowercase transition-all cursor-pointer truncate ${
                active
                  ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] font-semibold'
                  : 'bg-[var(--paper-surface)]/75 text-[var(--ink-primary)]'
              }`}
            >
              {p.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setIsCustomOpen((prev) => !prev)}
          className={`py-1.5 px-2 rounded-full lowercase transition-all cursor-pointer truncate ${
            isCustomOpen
              ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] font-semibold'
              : 'bg-[var(--paper-surface)]/75 text-[var(--ink-primary)]'
          }`}
        >
          {t('customPreset')}
        </button>
      </div>

      {isCustomOpen && (
        <form
          onSubmit={handleApplyCustom}
          className="mb-3 bg-[var(--paper-surface)] rounded-2xl p-3 flex items-center justify-between gap-2 shadow-xs"
        >
          <span className="text-[11px] text-[var(--ink-secondary)] lowercase">
            {t('minutesRange')}
          </span>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min="1"
              max="180"
              value={customMinutes}
              onChange={(e) => setCustomMinutes(e.target.value)}
              className="w-16 bg-black/5 rounded-full px-3 py-1 text-xs text-center tabular-nums focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="bg-[var(--ink-primary)] text-[var(--paper-surface)] text-[11px] px-3.5 py-1 rounded-full lowercase cursor-pointer"
            >
              {t('applyBtn')}
            </button>
          </div>
        </form>
      )}

      <div className="bg-[var(--paper-surface)] rounded-[24px] p-5 text-center space-y-3 shadow-[0_4px_14px_rgba(0,0,0,0.04)]">
        <div className="text-5xl font-bold tracking-tight tabular-nums">
          {minsDisplay}:{secsDisplay}
        </div>

        <p className="text-[11px] text-[var(--ink-secondary)] lowercase">
          {isRunning ? t('runningStatus') : `${t('blockOfMin')} ${durationMinutes} min`}
        </p>

        <div className="flex items-center justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setIsRunning((r) => !r)}
            className="bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-semibold px-6 py-2.5 rounded-full lowercase cursor-pointer hover:opacity-90"
          >
            {isRunning ? t('pauseBtn') : t('startBtn')}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsRunning(false);
              setSecondsLeft(durationMinutes * 60);
            }}
            className="bg-black/6 text-[var(--ink-primary)] text-xs font-medium px-4 py-2.5 rounded-full lowercase cursor-pointer hover:bg-black/10"
          >
            {t('resetBtn')}
          </button>
        </div>
      </div>
    </FolderCard>
  );
}