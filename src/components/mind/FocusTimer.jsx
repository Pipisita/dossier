import { useState, useEffect } from 'react';
import { FolderCard } from '../ui/FolderCard';
import { storageService } from '../../services/storageService';
import { playChimeSound } from '../../utils/soundEffects';

const PRESETS = [
  { id: 'pomodoro', label: '25m focus', minutes: 25 },
  { id: 'deep', label: '50m deep', minutes: 50 },
  { id: 'break', label: '10m pausa', minutes: 10 },
];

export function FocusTimer({ userId }) {
  const [selectedPreset, setSelectedPreset] = useState('pomodoro');
  const [customMinutes, setCustomMinutes] = useState('40');
  const [isCustomOpen, setIsCustomOpen] = useState(false);

  const [durationMinutes, setDurationMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  const [sessionsCompleted, setSessionsCompleted] = useState(() =>
    storageService.getForUser(userId, 'dossier_focus_sessions', 0)
  );

  useEffect(() => {
    storageService.setForUser(userId, 'dossier_focus_sessions', sessionsCompleted);
  }, [userId, sessionsCompleted]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setSessionsCompleted((s) => s + 1);
          playChimeSound();
          return durationMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, durationMinutes]);

  const applyMinutes = (mins, presetId) => {
    const safeMins = Math.max(1, Math.min(180, Number(mins) || 25));
    setIsRunning(false);
    setSelectedPreset(presetId);
    setDurationMinutes(safeMins);
    setSecondsLeft(safeMins * 60);
  };

  const handleApplyCustom = (e) => {
    e.preventDefault();
    applyMinutes(customMinutes, 'custom');
    setIsCustomOpen(false);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <FolderCard
      tabLabel="01 // focus timer"
      subtitle={`${sessionsCompleted} sesiones hoy`}
    >
      <div className="flex flex-wrap gap-1.5 mb-3">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => {
              setIsCustomOpen(false);
              applyMinutes(preset.minutes, preset.id);
            }}
            className={`flex-1 py-2 px-2.5 text-[11px] rounded-full transition-all lowercase cursor-pointer ${
              selectedPreset === preset.id && !isCustomOpen
                ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] font-semibold'
                : 'bg-[var(--paper-surface)] text-[var(--ink-primary)]'
            }`}
          >
            {preset.label}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setIsCustomOpen((prev) => !prev)}
          className={`py-2 px-3 text-[11px] rounded-full transition-all lowercase cursor-pointer ${
            selectedPreset === 'custom' || isCustomOpen
              ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] font-semibold'
              : 'bg-[var(--paper-surface)] text-[var(--ink-primary)]'
          }`}
        >
          {selectedPreset === 'custom' ? `${durationMinutes}m ✎` : 'personalizado'}
        </button>
      </div>

      {isCustomOpen && (
        <form
          onSubmit={handleApplyCustom}
          className="mb-3 p-3 bg-[var(--paper-surface)] rounded-2xl flex items-center justify-between gap-2 shadow-xs"
        >
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max="180"
              value={customMinutes}
              onChange={(e) => setCustomMinutes(e.target.value)}
              className="w-16 bg-black/6 rounded-full px-3 py-1.5 text-xs font-semibold text-center tabular-nums focus:outline-none"
              autoFocus
            />
            <span className="text-xs text-[var(--ink-secondary)] lowercase">
              minutos (1 - 180)
            </span>
          </div>

          <button
            type="submit"
            className="bg-[var(--ink-primary)] text-[var(--paper-surface)] text-[11px] font-medium px-4 py-1.5 rounded-full lowercase cursor-pointer"
          >
            aplicar
          </button>
        </form>
      )}

      <div className="bg-[var(--paper-surface)] rounded-[24px] py-7 px-4 text-center shadow-[0_4px_14px_rgba(0,0,0,0.04)]">
        <p className="text-[11px] text-[var(--ink-secondary)] lowercase mb-1">
          {isRunning ? 'en curso · sin distracciones' : `bloque de ${durationMinutes} min`}
        </p>

        <div className="text-5xl font-bold tracking-tight tabular-nums my-2">
          {mins}:{secs}
        </div>

        <div className="flex justify-center gap-2 mt-4">
          <button
            type="button"
            onClick={() => setIsRunning((r) => !r)}
            className="bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-semibold px-6 py-2.5 rounded-full lowercase cursor-pointer hover:opacity-90"
          >
            {isRunning ? 'pausar' : 'iniciar'}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsRunning(false);
              setSecondsLeft(durationMinutes * 60);
            }}
            className="bg-black/6 text-[var(--ink-primary)] text-xs font-medium px-4 py-2.5 rounded-full lowercase cursor-pointer hover:bg-black/10"
          >
            reiniciar
          </button>
        </div>
      </div>
    </FolderCard>
  );
}