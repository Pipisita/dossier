import { useState } from 'react';
import { FolderCard } from '../ui/FolderCard';
import { useLanguage } from '../../context/LanguageContext';

const DAYS = [
  { key: 'LUN', es: 'lun', en: 'mon' },
  { key: 'MAR', es: 'mar', en: 'tue' },
  { key: 'MIE', es: 'mie', en: 'wed' },
  { key: 'JUE', es: 'jue', en: 'thu' },
  { key: 'VIE', es: 'vie', en: 'fri' },
  { key: 'SAB', es: 'sab', en: 'sat' },
  { key: 'DOM', es: 'dom', en: 'sun' },
];

export function WorkoutLog({
  selectedDay,
  onSelectDay,
  routine,
  onUpdateFocus,
  onToggleExercise,
  onAddExercise,
  onEditExercise,
  onDeleteExercise,
  workoutHistory = [],
  onFinishWorkout,
  onDeleteWorkoutHistory,
}) {
  const { lang, t } = useLanguage();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [sets, setSets] = useState('4');
  const [reps, setReps] = useState('10');
  const [weight, setWeight] = useState('');

  const completedCount = routine.exercises.filter((e) => e.done).length;
  const activeDayObj = DAYS.find((d) => d.key === selectedDay) || DAYS[0];
  const localizedDayLabel = lang === 'es' ? activeDayObj.es : activeDayObj.en;

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSets('4');
    setReps('10');
    setWeight('');
    setIsFormOpen(false);
  };

  const handleOpenEdit = (ex) => {
    setEditingId(ex.id);
    setName(ex.name);
    setSets(ex.sets);
    setReps(ex.reps);
    setWeight(ex.weight);
    setIsFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingId) {
      onEditExercise?.(editingId, {
        name: name.trim(),
        sets,
        reps,
        weight: weight || 'BW',
      });
    } else {
      onAddExercise({ name, sets, reps, weight });
    }
    resetForm();
  };

  const handleCompleteSession = () => {
    const ok = onFinishWorkout?.();
    if (ok) {
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 2200);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-7 gap-1">
        {DAYS.map((day) => {
          const active = selectedDay === day.key && !showHistory;
          return (
            <button
              key={day.key}
              onClick={() => {
                setShowHistory(false);
                onSelectDay(day.key);
              }}
              className={`text-[11px] py-2 rounded-full border transition-all lowercase cursor-pointer ${
                active
                  ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--paper-surface)] font-semibold'
                  : 'bg-transparent text-[var(--text-shell-muted)] border-[var(--border-shell)] hover:text-[var(--text-shell)]'
              }`}
            >
              {lang === 'es' ? day.es : day.en}
            </button>
          );
        })}
      </div>

      <FolderCard
        tabLabel={showHistory ? t('gymHistoryTab') : `${t('gymDayTab')} // ${localizedDayLabel}`}
        subtitle={
          showHistory
            ? `${workoutHistory.length} ${t('sessionsCount')}`
            : `${completedCount}/${routine.exercises.length} ${t('doneBadge')}`
        }
        action={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowHistory((prev) => !prev)}
              className={`text-[11px] px-2.5 py-1 rounded-full lowercase font-medium cursor-pointer ${
                showHistory
                  ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)]'
                  : 'bg-[var(--paper-surface)]/75 text-[var(--ink-primary)]'
              }`}
            >
              {showHistory ? t('routineBtn') : `${t('historyBtn')} (${workoutHistory.length})`}
            </button>

            {!showHistory && (
              <button
                type="button"
                onClick={() => (isFormOpen ? resetForm() : setIsFormOpen(true))}
                className="text-[11px] text-[var(--ink-primary)] bg-[var(--paper-surface)] px-3 py-1 rounded-full lowercase font-medium shadow-xs cursor-pointer"
              >
                {isFormOpen ? '×' : t('addExerciseBtn')}
              </button>
            )}
          </div>
        }
      >
        {showHistory ? (
          workoutHistory.length === 0 ? (
            <p className="text-xs text-center py-6 text-[var(--ink-secondary)] lowercase">
              {t('noSessionsYet')}
            </p>
          ) : (
            <div className="space-y-2.5">
              {workoutHistory.map((session) => (
                <div
                  key={session.id}
                  className="bg-[var(--paper-surface)] rounded-2xl p-3.5 space-y-2 shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold lowercase">{session.focus}</p>
                      <p className="text-[10px] text-[var(--ink-secondary)] tabular-nums lowercase">
                        {session.date} · {session.day.toLowerCase()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteWorkoutHistory?.(session.id)}
                      className="text-xs text-[var(--ink-secondary)]/50 hover:text-[var(--ink-primary)] px-1 cursor-pointer"
                    >
                      ×
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1 border-t border-black/8">
                    {session.exercises.map((ex, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] bg-black/5 px-2.5 py-1 rounded-full tabular-nums lowercase"
                      >
                        {ex.name} · {ex.sets}×{ex.reps} ({ex.weight === 'BW' ? 'bw' : `${ex.weight}kg`})
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <>
            <div className="mb-3 border-b border-[var(--ink-primary)]/15 pb-2">
              <label className="text-[10px] lowercase text-[var(--ink-secondary)] block">
                {t('splitLabel')}
              </label>
              <input
                type="text"
                value={routine.focus}
                onChange={(e) => onUpdateFocus(e.target.value)}
                className="w-full bg-transparent text-sm font-bold lowercase tracking-tight focus:outline-none mt-0.5"
              />
            </div>

            {isFormOpen && (
              <form
                onSubmit={handleSubmit}
                className="mb-3 p-3.5 bg-[var(--paper-surface)] rounded-2xl space-y-2.5 shadow-sm"
              >
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('exercisePlaceholder')}
                  className="w-full bg-transparent border-b border-[var(--ink-primary)]/20 pb-1 text-xs font-medium lowercase focus:outline-none"
                  autoFocus
                />
                <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                  <input
                    type="text"
                    value={sets}
                    onChange={(e) => setSets(e.target.value)}
                    placeholder={t('setsPlaceholder')}
                    className="bg-black/5 rounded-full px-3 py-1.5 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={reps}
                    onChange={(e) => setReps(e.target.value)}
                    placeholder={t('repsPlaceholder')}
                    className="bg-black/5 rounded-full px-3 py-1.5 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder={t('weightPlaceholderGym')}
                    className="bg-black/5 rounded-full px-3 py-1.5 focus:outline-none"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs px-4 py-1.5 rounded-full lowercase cursor-pointer"
                  >
                    {editingId ? t('saveChanges') : t('addBtnGym')}
                  </button>
                </div>
              </form>
            )}

            {routine.exercises.length === 0 ? (
              <p className="text-xs text-center py-5 text-[var(--ink-secondary)] lowercase">
                {t('restDayEmpty')}
              </p>
            ) : (
              <ul className="space-y-2">
                {routine.exercises.map((ex) => (
                  <li
                    key={ex.id}
                    onClick={() => onToggleExercise(ex.id)}
                    className={`flex items-center justify-between p-3 rounded-2xl transition-all cursor-pointer select-none ${
                      ex.done
                        ? 'bg-[var(--paper-surface)]/55'
                        : 'bg-[var(--paper-surface)] shadow-[0_4px_14px_rgba(0,0,0,0.04)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-5 h-5 rounded-full border-[1.5px] border-[var(--ink-primary)] flex items-center justify-center text-[11px] shrink-0 ${
                          ex.done
                            ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)]'
                            : 'bg-transparent opacity-45'
                        }`}
                      >
                        {ex.done && '✓'}
                      </div>

                      <div className="min-w-0">
                        <p
                          className={`text-xs font-semibold lowercase truncate ${
                            ex.done ? 'line-through opacity-55' : ''
                          }`}
                        >
                          {ex.name}
                        </p>
                        <div className="flex items-center gap-2 text-[11px] tabular-nums text-[var(--ink-secondary)] mt-0.5 lowercase">
                          <span>
                            {ex.sets} × {ex.reps}
                          </span>
                          <span>•</span>
                          <span className="font-semibold text-[var(--ink-primary)]">
                            {ex.weight === 'BW' ? t('bodyWeight') : `${ex.weight} kg`}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenEdit(ex);
                        }}
                        className="w-6 h-6 rounded-full hover:bg-black/8 flex items-center justify-center text-[11px] text-[var(--ink-secondary)] cursor-pointer"
                      >
                        ✎
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteExercise(ex.id);
                        }}
                        className="text-xs text-[var(--ink-secondary)]/50 hover:text-[var(--ink-primary)] px-1.5 cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {completedCount > 0 && (
              <button
                type="button"
                onClick={handleCompleteSession}
                className="w-full mt-3 bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-semibold py-2.5 rounded-full lowercase cursor-pointer hover:opacity-90 transition-opacity"
              >
                {t('finishSessionBtn')} ({completedCount}/{routine.exercises.length})
              </button>
            )}

            {savedBanner && (
              <p className="mt-2.5 text-center text-[11px] font-semibold bg-[var(--paper-surface)] py-2 rounded-full lowercase">
                {t('sessionSavedBanner')}
              </p>
            )}
          </>
        )}
      </FolderCard>
    </div>
  );
}