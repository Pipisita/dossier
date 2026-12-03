import { useState } from 'react';
import { storageService } from '../../services/storageService';
import { playPopSound } from '../../utils/soundEffects';
import { useLanguage } from '../../context/LanguageContext';

export function QuickActionModal({
  isOpen,
  onClose,
  userId,
  todayKey,
  onAddMeal,
  onAddWeight,
  onGoToFocus,
  onQuickTaskAdded,
}) {
  const { t } = useLanguage();
  const [mode, setMode] = useState('task');
  const [taskText, setTaskText] = useState('');
  const [mealName, setMealName] = useState('');
  const [mealKcal, setMealKcal] = useState('');
  const [weightVal, setWeightVal] = useState('');
  const [feedback, setFeedback] = useState('');

  if (!isOpen) return null;

  const showDoneAndClose = (msg) => {
    playPopSound();
    setFeedback(msg);
    setTimeout(() => {
      setFeedback('');
      onClose();
    }, 650);
  };

  const handleSaveTask = (e) => {
    e.preventDefault();
    if (!taskText.trim()) return;
    const current = storageService.getForUser(userId, 'dossier_quick_tasks', {});
    const updated = {
      ...current,
      [todayKey]: [
        ...(current[todayKey] || []),
        { id: `qt-${Date.now()}`, text: taskText.trim(), done: false },
      ],
    };
    storageService.setForUser(userId, 'dossier_quick_tasks', updated);
    setTaskText('');
    onQuickTaskAdded?.();
    showDoneAndClose(t('qaTaskDone'));
  };

  const handleSaveMeal = (e) => {
    e.preventDefault();
    if (!mealName.trim()) return;
    onAddMeal?.({
      name: mealName.trim(),
      kcal: Number(mealKcal) || 0,
      tag: 'quick log',
    });
    setMealName('');
    setMealKcal('');
    showDoneAndClose(t('qaMealDone'));
  };

  const handleSaveWeight = (e) => {
    e.preventDefault();
    if (!weightVal) return;
    onAddWeight?.(todayKey, weightVal);
    setWeightVal('');
    showDoneAndClose(t('qaWeightDone'));
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[398px] bg-[var(--folder-surface)] paper-texture text-[var(--ink-primary)] rounded-[32px] p-5 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-[var(--ink-secondary)] lowercase">
              {t('quickCaptureSub')}
            </span>
            <h3 className="text-lg font-bold lowercase tracking-tight">
              {t('quickRegisterTitle')}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--paper-surface)] flex items-center justify-center text-sm cursor-pointer"
          >
            ×
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1.5 bg-[var(--paper-surface)]/70 p-1 rounded-2xl text-[11px]">
          {[
            { id: 'task', label: t('qaTask') },
            { id: 'meal', label: t('qaMeal') },
            { id: 'weight', label: t('qaWeight') },
            { id: 'focus', label: t('qaTimer') },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'focus') {
                  onClose();
                  onGoToFocus?.();
                  return;
                }
                setMode(item.id);
              }}
              className={`py-2 rounded-xl font-medium lowercase transition-all cursor-pointer ${
                mode === item.id
                  ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] font-semibold'
                  : 'text-[var(--ink-primary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {feedback ? (
          <div className="bg-[var(--paper-surface)] rounded-2xl py-6 text-center text-xs font-semibold lowercase">
            {feedback}
          </div>
        ) : (
          <div className="bg-[var(--paper-surface)] rounded-[24px] p-4 shadow-xs">
            {mode === 'task' && (
              <form onSubmit={handleSaveTask} className="space-y-3">
                <label className="text-[11px] text-[var(--ink-secondary)] lowercase block">
                  {t('qaTaskLabel')}
                </label>
                <input
                  type="text"
                  value={taskText}
                  onChange={(e) => setTaskText(e.target.value)}
                  placeholder={t('qaTaskPlaceholder')}
                  className="w-full bg-black/5 rounded-2xl px-3.5 py-2.5 text-xs lowercase focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="w-full bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-semibold py-2.5 rounded-full lowercase cursor-pointer"
                >
                  {t('qaTaskBtn')}
                </button>
              </form>
            )}

            {mode === 'meal' && (
              <form onSubmit={handleSaveMeal} className="space-y-3">
                <label className="text-[11px] text-[var(--ink-secondary)] lowercase block">
                  {t('qaMealLabel')}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={mealName}
                    onChange={(e) => setMealName(e.target.value)}
                    placeholder={t('qaMealPlaceholder')}
                    className="flex-1 bg-black/5 rounded-2xl px-3.5 py-2.5 text-xs lowercase focus:outline-none"
                    autoFocus
                  />
                  <input
                    type="number"
                    value={mealKcal}
                    onChange={(e) => setMealKcal(e.target.value)}
                    placeholder="kcal"
                    className="w-20 bg-black/5 rounded-2xl px-3 py-2.5 text-xs tabular-nums focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-semibold py-2.5 rounded-full lowercase cursor-pointer"
                >
                  {t('qaMealBtn')}
                </button>
              </form>
            )}

            {mode === 'weight' && (
              <form onSubmit={handleSaveWeight} className="space-y-3">
                <label className="text-[11px] text-[var(--ink-secondary)] lowercase block">
                  {t('qaWeightLabel')}
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={weightVal}
                  onChange={(e) => setWeightVal(e.target.value)}
                  placeholder="ej: 58.5"
                  className="w-full bg-black/5 rounded-2xl px-3.5 py-2.5 text-xs tabular-nums focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="w-full bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-semibold py-2.5 rounded-full lowercase cursor-pointer"
                >
                  {t('qaWeightBtn')}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}