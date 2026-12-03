import { useState, useEffect } from 'react';
import { FolderCard } from '../ui/FolderCard';
import { storageService } from '../../services/storageService';
import { playPopSound } from '../../utils/soundEffects';
import { useLanguage } from '../../context/LanguageContext';

export function QuickTasks({ userId, selectedDate }) {
  const { t } = useLanguage();
  const [tasksByDate, setTasksByDate] = useState(() =>
    storageService.getForUser(userId, 'dossier_quick_tasks', {})
  );
  const [input, setInput] = useState('');

  useEffect(() => {
    storageService.setForUser(userId, 'dossier_quick_tasks', tasksByDate);
  }, [userId, tasksByDate]);

  const tasks = tasksByDate[selectedDate] || [];
  const doneCount = tasks.filter((t) => t.done).length;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setTasksByDate((prev) => ({
      ...prev,
      [selectedDate]: [
        ...(prev[selectedDate] || []),
        { id: `qt-${Date.now()}`, text: input.trim(), done: false },
      ],
    }));
    setInput('');
  };

  const toggleTask = (id) => {
    const target = tasks.find((t) => t.id === id);
    if (target && !target.done) playPopSound();
    setTasksByDate((prev) => ({
      ...prev,
      [selectedDate]: (prev[selectedDate] || []).map((t) =>
        t.id === id ? { ...t, done: !t.done } : t
      ),
    }));
  };

  const deleteTask = (id) => {
    setTasksByDate((prev) => ({
      ...prev,
      [selectedDate]: (prev[selectedDate] || []).filter((t) => t.id !== id),
    }));
  };

  return (
    <FolderCard tabLabel={t('tabTasks')} subtitle={`${doneCount}/${tasks.length}`}>
      <form onSubmit={handleAdd} className="flex items-center gap-2 mb-2.5">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t('addTaskPlaceholder')}
          className="flex-1 bg-[var(--paper-surface)] rounded-full px-4 py-2.5 text-xs lowercase placeholder:text-[var(--ink-secondary)]/55 focus:outline-none shadow-xs"
        />
        <button
          type="submit"
          className="bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-semibold px-4 py-2.5 rounded-full lowercase cursor-pointer hover:opacity-90"
        >
          {t('addBtn')}
        </button>
      </form>

      {tasks.length === 0 ? (
        <p className="text-[11px] text-center py-3 text-[var(--ink-secondary)] lowercase">
          {t('emptyTasks')}
        </p>
      ) : (
        <ul className="space-y-1.5">
          {tasks.map((task) => (
            <li
              key={task.id}
              onClick={() => toggleTask(task.id)}
              className="bg-[var(--paper-surface)] rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer select-none shadow-2xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-4 h-4 rounded-full border border-[var(--ink-primary)] flex items-center justify-center text-[10px] shrink-0 ${
                    task.done
                      ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)]'
                      : 'opacity-45'
                  }`}
                >
                  {task.done && '✓'}
                </span>
                <span
                  className={`text-xs lowercase truncate ${
                    task.done ? 'line-through opacity-50' : 'font-medium'
                  }`}
                >
                  {task.text}
                </span>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteTask(task.id);
                }}
                className="text-xs text-[var(--ink-secondary)]/50 hover:text-[var(--ink-primary)] px-1 cursor-pointer"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </FolderCard>
  );
}