import { useState, useEffect, useMemo } from 'react';
import { FolderCard } from '../ui/FolderCard';

const ICON_CHOICES = ['♡', '✦', '▲', '☾', '◈', '✧', '✿', '⌘', '☁', '⋆', '⌖', '❖'];

const ICON_COLORS = [
  { id: 'default', value: null, label: 'auto' },
  { id: 'noir', value: '#18181b', label: 'noir' },
  { id: 'petal', value: '#f4c9d6', label: 'petal' },
  { id: 'lavender', value: '#d8c7de', label: 'mist' },
  { id: 'matcha', value: '#c2d8c4', label: 'matcha' },
  { id: 'sky', value: '#bae6fd', label: 'sky' },
  { id: 'butter', value: '#fde68a', label: 'cream' },
  { id: 'peach', value: '#fed7aa', label: 'peach' },
];

const WEEK_DAY_OPTIONS = [
  { val: 1, label: 'l' },
  { val: 2, label: 'm' },
  { val: 3, label: 'x' },
  { val: 4, label: 'j' },
  { val: 5, label: 'v' },
  { val: 6, label: 's' },
  { val: 0, label: 'd' },
];

function timeToMinutes(timeStr) {
  if (!timeStr || !timeStr.includes(':')) return null;
  const [hh, mm] = timeStr.split(':').map(Number);
  if (isNaN(hh) || isNaN(mm)) return null;
  return hh * 60 + mm;
}

function formatDuration(totalMinutes) {
  if (totalMinutes <= 0) return '0m';
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function HabitList({
  habits,
  logs,
  progress,
  selectedDate,
  todayKey,
  isPlus = false,
  onOpenPlus,
  onIncrement,
  onAddHabit,
  onEditHabit,
  onUpdateHabitTime,
  onDeleteHabit,
}) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingHabitId, setEditingHabitId] = useState(null);

  const [time, setTime] = useState('09:00');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState('HEALTH');
  const [icon, setIcon] = useState('♡');
  const [iconColor, setIconColor] = useState(null);
  const [frequency, setFrequency] = useState('daily');
  const [weekDays, setWeekDays] = useState([1, 2, 3, 4, 5]);
  const [monthDay, setMonthDay] = useState(1);
  const [target, setTarget] = useState(1);
  const [step, setStep] = useState(1);
  const [unit, setUnit] = useState('');
  const [isEssential, setIsEssential] = useState(true);

  const [editingTimeId, setEditingTimeId] = useState(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const isToday = !selectedDate || !todayKey || selectedDate === todayKey;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const { timedHabits, anytimeHabits } = useMemo(() => {
    const withTime = [];
    const withoutTime = [];

    habits.forEach((h) => {
      const mins = timeToMinutes(h.time);
      if (mins !== null) {
        withTime.push({ ...h, _mins: mins });
      } else {
        withoutTime.push(h);
      }
    });

    withTime.sort((a, b) => a._mins - b._mins);
    return { timedHabits: withTime, anytimeHabits: withoutTime };
  }, [habits]);

  const resetForm = () => {
    setEditingHabitId(null);
    setTime('09:00');
    setTitle('');
    setSubtitle('');
    setCategory('HEALTH');
    setIcon('♡');
    setIconColor(null);
    setFrequency('daily');
    setWeekDays([1, 2, 3, 4, 5]);
    setMonthDay(1);
    setTarget(1);
    setStep(1);
    setUnit('');
    setIsEssential(true);
    setIsFormOpen(false);
  };

  const openCreateForm = () => {
    if (isFormOpen && !editingHabitId) {
      resetForm();
      return;
    }
    resetForm();
    setIsFormOpen(true);
  };

  const openEditForm = (habit) => {
    setEditingHabitId(habit.id);
    setTime(habit.time || '');
    setTitle(habit.title);
    setSubtitle(habit.subtitle || '');
    setCategory(habit.category || 'HEALTH');
    setIcon(habit.icon || '♡');
    setIconColor(habit.iconColor || null);
    setFrequency(habit.frequency || 'daily');
    setWeekDays(habit.weekDays || [1, 2, 3, 4, 5]);
    setMonthDay(habit.monthDay || 1);
    setTarget(habit.target || 1);
    setStep(habit.step || 1);
    setUnit(habit.unit || '');
    setIsEssential(Boolean(habit.isEssential));
    setIsFormOpen(true);
  };

  const toggleWeekDay = (dayVal) => {
    setWeekDays((prev) =>
      prev.includes(dayVal)
        ? prev.length > 1
          ? prev.filter((d) => d !== dayVal)
          : prev
        : [...prev, dayVal]
    );
  };

  const handleSelectIconColor = (colorVal) => {
    if (colorVal !== null && !isPlus) {
      onOpenPlus?.();
      return;
    }
    setIconColor(colorVal);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const payload = {
      time,
      title,
      subtitle,
      category,
      icon,
      iconColor,
      frequency,
      weekDays,
      monthDay,
      target,
      step,
      unit,
      isEssential,
    };

    if (editingHabitId) {
      onEditHabit?.(editingHabitId, payload);
    } else {
      onAddHabit?.(payload);
    }
    resetForm();
  };

  const renderNowLine = (rightLabel) => (
    <div className="py-1.5 px-1 flex items-center gap-2 select-none">
      <span className="w-1.5 h-1.5 rounded-full bg-[var(--ink-primary)] shrink-0" />
      <span className="bg-[var(--ink-primary)] text-[var(--paper-surface)] text-[10px] font-semibold lowercase px-2 py-0.5 rounded-full shrink-0">
        now
      </span>
      <div className="flex-1 h-px bg-[var(--ink-primary)]/45" />
      {rightLabel && (
        <span className="text-[11px] font-medium tabular-nums text-[var(--ink-secondary)] lowercase shrink-0">
          {rightLabel}
        </span>
      )}
    </div>
  );

  const renderHabitCard = (habit) => {
    const current = logs[habit.id] || 0;
    const isDone = current >= habit.target;
    const fractionLabel = habit.unit
      ? `${current}/${habit.target} ${habit.unit}`
      : `${current}/${habit.target}`;

    const customBg = habit.iconColor;
    const isDarkCustom = customBg === '#18181b';

    return (
      <div
        onClick={() => onIncrement(habit.id)}
        className={`group flex items-center gap-3 p-3 rounded-2xl transition-all cursor-pointer select-none ${
          isDone
            ? 'bg-[var(--paper-surface)]/55'
            : 'bg-[var(--paper-surface)] shadow-[0_4px_14px_rgba(0,0,0,0.04)] hover:scale-[1.01]'
        }`}
      >
        {/* Burbuja de ícono minimalista */}
        <div
          style={
            customBg
              ? {
                  backgroundColor: customBg,
                  color: isDarkCustom ? '#ffffff' : '#141414',
                }
              : undefined
          }
          className={`w-10 h-10 rounded-full flex items-center justify-center text-sm shrink-0 ${
            !customBg ? 'bg-[var(--ink-primary)]/8 text-[var(--ink-primary)]' : ''
          }`}
        >
          {habit.icon || '♡'}
        </div>

        {/* Contenido compacto: título + fila única con hora, fracción y detalle */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <p
              className={`text-sm font-semibold lowercase truncate ${
                isDone ? 'line-through opacity-50' : ''
              }`}
            >
              {habit.title}
            </p>
            {habit.time && (
              editingTimeId === habit.id ? (
                <input
                  type="time"
                  value={habit.time}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => onUpdateHabitTime?.(habit.id, e.target.value)}
                  onBlur={() => setEditingTimeId(null)}
                  autoFocus
                  className="text-[10px] font-medium tabular-nums bg-[var(--ink-primary)] text-[var(--paper-surface)] px-2 py-0.5 rounded-full focus:outline-none"
                />
              ) : (
                <button
                  type="button"
                  title="tocá para cambiar el horario"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingTimeId(habit.id);
                  }}
                  className="text-[10px] font-medium tabular-nums bg-black/6 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] px-2 py-0.5 rounded-full lowercase cursor-pointer shrink-0"
                >
                  {habit.time}
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-1.5 mt-1">
            <span className="font-pixel text-[10px] bg-[var(--ink-primary)]/8 px-2 py-0.5 rounded-full text-[var(--ink-primary)] lowercase shrink-0">
              {fractionLabel}
            </span>
            <span className="text-[11px] text-[var(--ink-secondary)] lowercase truncate">
              {habit.subtitle}
            </span>
          </div>
        </div>

        {/* Racha pixel + editar + check + eliminar */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="font-pixel text-[10px] text-[var(--ink-secondary)] lowercase">
            {habit.streak}d
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openEditForm(habit);
            }}
            title="editar hábito"
            className="opacity-60 group-hover:opacity-100 w-5 h-5 rounded-full hover:bg-black/8 flex items-center justify-center text-[10px] text-[var(--ink-secondary)] cursor-pointer"
          >
            ✎
          </button>

          <div
            className={`w-6 h-6 rounded-full border-[1.5px] border-[var(--ink-primary)] flex items-center justify-center text-xs transition-all ${
              isDone
                ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] scale-105'
                : 'bg-transparent opacity-40'
            }`}
          >
            {isDone && '✓'}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDeleteHabit(habit.id);
            }}
            title="eliminar"
            className="text-xs text-[var(--ink-secondary)]/40 hover:text-[var(--ink-primary)] pl-0.5 cursor-pointer"
          >
            ×
          </button>
        </div>
      </div>
    );
  };

  return (
    <FolderCard
      tabLabel="01 // 24h rituals"
      action={
        <button
          onClick={openCreateForm}
          className="text-[11px] text-[var(--ink-primary)] bg-[var(--paper-surface)] px-3 py-1 rounded-full lowercase font-medium shadow-xs hover:opacity-90 cursor-pointer"
        >
          {isFormOpen ? '× cerrar' : '+ nuevo'}
        </button>
      }
    >
      {/* BARRA DE PROGRESO */}
      <div className="mb-3.5 bg-[var(--paper-surface)]/65 p-3 rounded-2xl">
        <div className="flex justify-between items-center text-xs mb-1.5">
          <span className="lowercase font-medium text-[var(--ink-secondary)]">
            daily progress
          </span>
          <span className="font-pixel text-xs font-semibold text-[var(--ink-primary)]">
            {progress}%
          </span>
        </div>
        <div className="w-full h-1.5 bg-[var(--ink-primary)]/12 rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--ink-primary)] transition-all duration-300 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* FORMULARIO DE CREACIÓN / EDICIÓN */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="mb-3.5 p-3.5 bg-[var(--paper-surface)] rounded-2xl space-y-3 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="font-pixel text-[10px] text-[var(--ink-secondary)] lowercase">
              {editingHabitId ? '✎ editando hábito' : '+ nuevo hábito'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="bg-black/5 rounded-full px-3 py-1.5 text-xs font-medium tabular-nums focus:outline-none"
            />
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="nombre del hábito..."
              className="flex-1 bg-transparent border-b border-[var(--ink-primary)]/15 pb-1 text-xs font-medium lowercase placeholder:text-[var(--ink-secondary)]/50 focus:outline-none"
              autoFocus
            />
          </div>

          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="detalle breve..."
            className="w-full bg-transparent border-b border-[var(--ink-primary)]/10 pb-1.5 text-[11px] lowercase placeholder:text-[var(--ink-secondary)]/45 focus:outline-none"
          />

          {/* Selector de ícono monocromático */}
          <div>
            <span className="text-[10px] text-[var(--ink-secondary)] lowercase block mb-1">
              ícono
            </span>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              {ICON_CHOICES.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-xs transition-all cursor-pointer ${
                    icon === ic
                      ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] scale-105'
                      : 'bg-black/5 text-[var(--ink-primary)]'
                  }`}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>

          {/* Color de ícono (dossier+) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-[var(--ink-secondary)] lowercase">
                color del ícono
              </span>
              {!isPlus && (
                <span className="font-pixel text-[9px] bg-black/8 px-2 py-0.5 rounded-full lowercase">
                  dossier+ ✦
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {ICON_COLORS.map((col) => {
                const selected = iconColor === col.value;
                return (
                  <button
                    key={col.id}
                    type="button"
                    title={col.label}
                    onClick={() => handleSelectIconColor(col.value)}
                    style={col.value ? { backgroundColor: col.value } : undefined}
                    className={`w-6 h-6 rounded-full border transition-transform cursor-pointer flex items-center justify-center text-[9px] ${
                      !col.value ? 'bg-black/8 text-[var(--ink-primary)]' : ''
                    } ${
                      selected
                        ? 'border-[var(--ink-primary)] scale-110 ring-1 ring-[var(--ink-primary)]'
                        : 'border-black/15'
                    }`}
                  >
                    {!col.value && 'auto'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Frecuencia de repetición */}
          <div className="space-y-2 pt-1 border-t border-black/8">
            <span className="text-[10px] text-[var(--ink-secondary)] lowercase block">
              repetición
            </span>
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              {[
                { id: 'daily', label: 'diariamente' },
                { id: 'weekly', label: 'semanalmente' },
                { id: 'monthly', label: 'mensualmente' },
              ].map((freq) => (
                <button
                  key={freq.id}
                  type="button"
                  onClick={() => setFrequency(freq.id)}
                  className={`py-1.5 rounded-full lowercase transition-all cursor-pointer ${
                    frequency === freq.id
                      ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] font-medium'
                      : 'bg-black/5 text-[var(--ink-primary)]'
                  }`}
                >
                  {freq.label}
                </button>
              ))}
            </div>

            {frequency === 'weekly' && (
              <div className="flex justify-between gap-1 pt-0.5">
                {WEEK_DAY_OPTIONS.map((d) => {
                  const active = weekDays.includes(d.val);
                  return (
                    <button
                      key={d.val}
                      type="button"
                      onClick={() => toggleWeekDay(d.val)}
                      className={`w-8 h-8 rounded-full text-xs lowercase font-medium cursor-pointer ${
                        active
                          ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)]'
                          : 'bg-black/5 text-[var(--ink-secondary)]'
                      }`}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>
            )}

            {frequency === 'monthly' && (
              <div className="flex items-center gap-2 text-[11px] pt-0.5">
                <span className="text-[var(--ink-secondary)] lowercase">
                  repetir cada día del mes:
                </span>
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={monthDay}
                  onChange={(e) => setMonthDay(Number(e.target.value))}
                  className="w-16 bg-black/5 rounded-full px-2.5 py-1 text-center tabular-nums"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-[11px]">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-black/5 rounded-full px-2.5 py-1.5 lowercase focus:outline-none"
            >
              <option value="HEALTH">health</option>
              <option value="STUDY">study</option>
              <option value="GYM">gym</option>
              <option value="NIGHT">night</option>
            </select>

            <input
              type="number"
              min="1"
              value={target}
              onChange={(e) => {
                const val = Number(e.target.value);
                setTarget(val);
                if (val === 1) setStep(1);
              }}
              placeholder="meta (1)"
              className="bg-black/5 rounded-full px-3 py-1.5 tabular-nums focus:outline-none"
            />

            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="unidad (ml)"
              className="bg-black/5 rounded-full px-3 py-1.5 lowercase focus:outline-none"
            />
          </div>

          {target > 1 && (
            <div className="flex items-center gap-2 text-[11px] px-1">
              <span className="text-[var(--ink-secondary)] lowercase">sumar por toque:</span>
              <input
                type="number"
                min="1"
                value={step}
                onChange={(e) => setStep(Number(e.target.value))}
                className="w-16 bg-black/5 rounded-full px-2.5 py-1 text-center tabular-nums"
              />
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-1.5 text-[11px] text-[var(--ink-secondary)] lowercase cursor-pointer">
              <input
                type="checkbox"
                checked={isEssential}
                onChange={(e) => setIsEssential(e.target.checked)}
                className="accent-[var(--ink-primary)] rounded"
              />
              esencial (low battery)
            </label>

            <button
              type="submit"
              className="bg-[var(--ink-primary)] text-[var(--paper-surface)] text-[11px] px-4 py-1.5 rounded-full lowercase font-medium cursor-pointer"
            >
              {editingHabitId ? 'guardar cambios' : 'crear hábito'}
            </button>
          </div>
        </form>
      )}

      {/* LÍNEA DE TIEMPO DE 24 HORAS */}
      {habits.length === 0 ? (
        <p className="font-mono-tech text-xs text-center py-6 text-[var(--ink-secondary)] lowercase">
          sin hábitos en esta vista ( ˘ ³˘)
        </p>
      ) : (
        <div className="space-y-2">
          {isToday &&
            timedHabits.length > 0 &&
            nowMinutes < timedHabits[0]._mins &&
            renderNowLine(`${formatDuration(timedHabits[0]._mins - nowMinutes)} restantes`)}

          {timedHabits.map((habit, index) => {
            const nextHabit = timedHabits[index + 1];
            const isLast = index === timedHabits.length - 1;

            const isCurrentBetween =
              isToday &&
              nextHabit &&
              nowMinutes >= habit._mins &&
              nowMinutes < nextHabit._mins;

            const isCurrentAfterLast = isToday && isLast && nowMinutes >= habit._mins;

            return (
              <div key={habit.id}>
                {renderHabitCard(habit)}

                {isCurrentBetween &&
                  renderNowLine(`${formatDuration(nextHabit._mins - nowMinutes)} restantes`)}

                {isCurrentAfterLast &&
                  renderNowLine(`${formatDuration(1440 - nowMinutes)} restantes del día`)}
              </div>
            );
          })}

          {anytimeHabits.length > 0 && (
            <div className="pt-2.5 mt-2 border-t border-dashed border-[var(--ink-primary)]/15 space-y-2">
              <span className="font-pixel text-[10px] text-[var(--ink-secondary)] lowercase block px-1">
                anytime
              </span>
              {anytimeHabits.map((habit) => (
                <div key={habit.id}>{renderHabitCard(habit)}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </FolderCard>
  );
}