import { useState } from 'react';
import { FolderCard } from '../ui/FolderCard';
import { ProgressRing } from '../ui/ProgressRing';

export function CalorieTracker({
  kcalGoal,
  onChangeGoal,
  consumedKcal,
  remainingKcal,
  kcalPercentage,
  meals,
  onAddMeal,
  onDeleteMeal,
}) {
  const [isLogging, setIsLogging] = useState(false);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [mealType, setMealType] = useState('BREAKFAST');
  const [mealName, setMealName] = useState('');
  const [mealKcal, setMealKcal] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!mealName.trim()) return;
    onAddMeal({ type: mealType, name: mealName, kcal: mealKcal });
    setMealName('');
    setMealKcal('');
    setIsLogging(false);
  };

  return (
    <FolderCard
      tabLabel="NUTRITION // KCAL"
      subtitle={`${kcalPercentage}%`}
      action={
        <button
          onClick={() => setIsEditingGoal(!isEditingGoal)}
          className="font-mono-tech text-[10px] text-[var(--text-shell)] border border-[var(--border-shell)] bg-[var(--bg-shell)] px-2.5 py-1 rounded-t-md cursor-pointer"
        >
          {isEditingGoal ? '[OK]' : `[META: ${kcalGoal}]`}
        </button>
      }
    >
      {/* Ajuste rápido de meta diaria */}
      {isEditingGoal && (
        <div className="mb-3 p-2.5 bg-[var(--paper-surface)] rounded-lg border border-[var(--ink-primary)]/20 flex items-center justify-between font-mono-tech text-xs">
          <span>Objetivo diario (kcal):</span>
          <input
            type="number"
            value={kcalGoal}
            onChange={(e) => onChangeGoal(Number(e.target.value) || 0)}
            className="w-24 border border-[var(--ink-primary)]/30 rounded px-2 py-1 text-right bg-transparent"
          />
        </div>
      )}

      {/* ANILLO CENTRAL + CONSUMED / REMAINING */}
      <div className="bg-[var(--paper-surface)] rounded-xl p-4 border border-[var(--ink-primary)]/20 mb-3">
        <div className="flex justify-center">
          <ProgressRing
            percentage={kcalPercentage}
            size={146}
            strokeWidth={10}
            mainText={consumedKcal}
            subText={`of ${kcalGoal} kcal`}
          />
        </div>

        <div className="grid grid-cols-2 divide-x divide-[var(--ink-primary)]/20 mt-4 pt-3 border-t border-[var(--ink-primary)]/15 text-center">
          <div>
            <p className="font-bold text-base">{consumedKcal}</p>
            <p className="font-mono-tech text-[10px] text-[var(--ink-secondary)] uppercase">
              Consumed
            </p>
          </div>
          <div>
            <p className="font-bold text-base">{remainingKcal}</p>
            <p className="font-mono-tech text-[10px] text-[var(--ink-secondary)] uppercase">
              Remaining
            </p>
          </div>
        </div>
      </div>

      {/* LISTA DE COMIDAS DEL DÍA */}
      <div className="flex justify-between items-center mb-2">
        <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
          TODAY'S MEALS
        </span>
        <button
          onClick={() => setIsLogging(!isLogging)}
          className="font-mono-tech text-[10px] bg-[var(--ink-primary)] text-[var(--paper-surface)] px-2.5 py-1 rounded-full cursor-pointer"
        >
          {isLogging ? '× Cerrar' : 'Log Food +'}
        </button>
      </div>

      {isLogging && (
        <form
          onSubmit={handleAdd}
          className="mb-3 p-3 bg-[var(--paper-surface)] rounded-lg border border-[var(--ink-primary)]/25 space-y-2"
        >
          <div className="flex gap-1.5">
            <select
              value={mealType}
              onChange={(e) => setMealType(e.target.value)}
              className="bg-transparent border border-[var(--ink-primary)]/30 rounded px-2 py-1 font-mono-tech text-[10px]"
            >
              <option value="BREAKFAST">BREAKFAST</option>
              <option value="LUNCH">LUNCH</option>
              <option value="SNACK">SNACK</option>
              <option value="DINNER">DINNER</option>
            </select>
            <input
              type="number"
              value={mealKcal}
              onChange={(e) => setMealKcal(e.target.value)}
              placeholder="Kcal"
              className="w-20 bg-transparent border border-[var(--ink-primary)]/30 rounded px-2 py-1 font-mono-tech text-[10px]"
            />
          </div>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={mealName}
              onChange={(e) => setMealName(e.target.value)}
              placeholder="¿Qué comiste?"
              className="flex-1 bg-transparent border-b border-[var(--ink-primary)]/30 text-xs py-1 focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="bg-[var(--ink-primary)] text-[var(--paper-surface)] font-mono-tech text-[10px] px-3 py-1 rounded cursor-pointer"
            >
              ADD
            </button>
          </div>
        </form>
      )}

      <ul className="space-y-1.5">
        {meals.map((meal) => (
          <li
            key={meal.id}
            className="flex items-center justify-between bg-[var(--paper-surface)]/85 px-3 py-2 rounded-lg border border-[var(--ink-primary)]/15"
          >
            <div className="min-w-0 pr-2">
              <span className="font-mono-tech text-[9px] text-[var(--ink-secondary)] block">
                [{meal.type}]
              </span>
              <p className="text-xs font-medium truncate">{meal.name}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono-tech text-xs font-semibold">{meal.kcal} kcal</span>
              <button
                onClick={() => onDeleteMeal(meal.id)}
                className="font-mono-tech text-xs text-[var(--ink-secondary)]/50 hover:text-[var(--ink-primary)] cursor-pointer"
              >
                ×
              </button>
            </div>
          </li>
        ))}
      </ul>
    </FolderCard>
  );
}