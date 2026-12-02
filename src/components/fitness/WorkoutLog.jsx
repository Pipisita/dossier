import { useState } from 'react';
import { FolderCard } from '../ui/FolderCard';

const DAYS = ['LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB', 'DOM'];

export function WorkoutLog({
  selectedDay,
  onSelectDay,
  routine,
  onUpdateFocus,
  onToggleExercise,
  onAddExercise,
  onEditExercise,
  onDeleteExercise,
}) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [sets, setSets] = useState('4');
  const [reps, setReps] = useState('10');
  const [weight, setWeight] = useState('');

  const completedCount = routine.exercises.filter((e) => e.done).length;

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
      onEditExercise?.(editingId, { name: name.trim(), sets, reps, weight: weight || 'BW' });
    } else {
      onAddExercise({ name, sets, reps, weight });
    }
    resetForm();
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-7 gap-1">
        {DAYS.map((day) => {
          const active = selectedDay === day;
          return (
            <button
              key={day}
              onClick={() => onSelectDay(day)}
              className={`text-[11px] py-2 rounded-full border transition-all lowercase cursor-pointer ${
                active
                  ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--paper-surface)] font-semibold'
                  : 'bg-transparent text-[var(--text-shell-muted)] border-[var(--border-shell)] hover:text-[var(--text-shell)]'
              }`}
            >
              {day.toLowerCase()}
            </button>
          );
        })}
      </div>

      <FolderCard
        tabLabel={`gym // ${selectedDay.toLowerCase()}`}
        subtitle={`${completedCount}/${routine.exercises.length} done`}
        action={
          <button
            onClick={() => (isFormOpen ? resetForm() : setIsFormOpen(true))}
            className="text-[11px] text-[var(--ink-primary)] bg-[var(--paper-surface)] px-3 py-1 rounded-full lowercase font-medium shadow-xs cursor-pointer"
          >
            {isFormOpen ? '× cerrar' : '+ ejercicio'}
          </button>
        }
      >
        <div className="mb-3 border-b border-[var(--ink-primary)]/15 pb-2">
          <label className="text-[10px] lowercase text-[var(--ink-secondary)] block">
            split / enfoque del día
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
              placeholder="ejercicio (ej: remo con barra)"
              className="w-full bg-transparent border-b border-[var(--ink-primary)]/20 pb-1 text-xs font-medium lowercase focus:outline-none"
              autoFocus
            />
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              <input
                type="text"
                value={sets}
                onChange={(e) => setSets(e.target.value)}
                placeholder="series (4)"
                className="bg-black/5 rounded-full px-3 py-1.5 focus:outline-none"
              />
              <input
                type="text"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                placeholder="reps (10)"
                className="bg-black/5 rounded-full px-3 py-1.5 focus:outline-none"
              />
              <input
                type="text"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="kg (40)"
                className="bg-black/5 rounded-full px-3 py-1.5 focus:outline-none"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="bg-[var(--ink-primary)] text-[var(--paper-surface)] text-[11px] px-4 py-1.5 rounded-full lowercase cursor-pointer"
              >
                {editingId ? 'guardar cambios' : 'agregar'}
              </button>
            </div>
          </form>
        )}

        {routine.exercises.length === 0 ? (
          <p className="text-xs text-center py-5 text-[var(--ink-secondary)] lowercase">
            día libre o sin ejercicios cargados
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
                        {ex.weight === 'BW' ? 'peso corp.' : `${ex.weight} kg`}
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
                    title="editar ejercicio"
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
      </FolderCard>
    </div>
  );
}