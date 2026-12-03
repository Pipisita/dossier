import { useState, useMemo } from 'react';
import { formatDateKey } from '../../hooks/useHabits';
import { useLanguage } from '../../context/LanguageContext';

export function WeekStrip({ selectedDate, todayKey, logsByDate = {}, onSelectDate }) {
  const { lang, t } = useLanguage();
  const [weekOffset, setWeekOffset] = useState(0);
  const [isMonthOpen, setIsMonthOpen] = useState(false);

  const dayLabels = lang === 'es' ? ['l', 'm', 'x', 'j', 'v', 's', 'd'] : ['m', 't', 'w', 't', 'f', 's', 's'];
  const locale = lang === 'es' ? 'es-ES' : 'en-US';

  const initialDate = useMemo(() => {
    const [y, m] = selectedDate.split('-').map(Number);
    return { year: y, month: m - 1 };
  }, [selectedDate]);

  const [viewMonth, setViewMonth] = useState(initialDate);

  const weekDays = useMemo(() => {
    const base = new Date();
    base.setDate(base.getDate() + weekOffset * 7);
    const day = base.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const monday = new Date(base);
    monday.setDate(base.getDate() + diffToMonday);

    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      return {
        key: formatDateKey(d),
        label: dayLabels[idx],
        dayNumber: d.getDate(),
        monthName: d.toLocaleDateString(locale, { month: 'short' }).toLowerCase(),
      };
    });
  }, [weekOffset, lang]);

  const activeMonthLabel = isMonthOpen
    ? new Date(viewMonth.year, viewMonth.month, 1)
        .toLocaleDateString(locale, { month: 'long' })
        .toLowerCase()
    : weekDays[3]?.monthName || '';

  const activeYearLabel = isMonthOpen ? viewMonth.year : '2026';

  const monthCells = useMemo(() => {
    const firstDay = new Date(viewMonth.year, viewMonth.month, 1);
    const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
    const daysInMonth = new Date(viewMonth.year, viewMonth.month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(viewMonth.year, viewMonth.month, d);
      cells.push({ key: formatDateKey(dateObj), dayNumber: d });
    }
    return cells;
  }, [viewMonth]);

  const changeMonth = (delta) => {
    setViewMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  return (
    <div className="bg-[var(--paper-surface)]/8 border border-[var(--border-shell)] rounded-[26px] p-3 space-y-2.5">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm text-[var(--text-shell)] lowercase">
            {activeMonthLabel}{' '}
            <span className="text-xs font-normal text-[var(--text-shell-muted)] tabular-nums">
              {activeYearLabel}
            </span>
          </span>

          <button
            type="button"
            onClick={() => setIsMonthOpen((prev) => !prev)}
            className={`text-[10px] px-2.5 py-0.5 rounded-full border transition-all lowercase cursor-pointer ${
              isMonthOpen
                ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--paper-surface)] font-semibold'
                : 'border-[var(--border-shell)] text-[var(--text-shell-muted)] hover:text-[var(--text-shell)]'
            }`}
          >
            {isMonthOpen ? t('weekBtn') : t('calBtn')}
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => (isMonthOpen ? changeMonth(-1) : setWeekOffset((w) => w - 1))}
            className="w-6 h-6 rounded-full border border-[var(--border-shell)] text-xs text-[var(--text-shell-muted)] hover:text-[var(--text-shell)] flex items-center justify-center cursor-pointer"
          >
            ‹
          </button>
          {(weekOffset !== 0 || selectedDate !== todayKey) && (
            <button
              onClick={() => {
                setWeekOffset(0);
                onSelectDate(todayKey);
                const [y, m] = todayKey.split('-').map(Number);
                setViewMonth({ year: y, month: m - 1 });
              }}
              className="px-2.5 h-6 rounded-full bg-[var(--folder-surface)] text-[var(--ink-primary)] text-[10px] font-semibold lowercase cursor-pointer"
            >
              {t('todayBtn')}
            </button>
          )}
          <button
            onClick={() => (isMonthOpen ? changeMonth(1) : setWeekOffset((w) => w + 1))}
            className="w-6 h-6 rounded-full border border-[var(--border-shell)] text-xs text-[var(--text-shell-muted)] hover:text-[var(--text-shell)] flex items-center justify-center cursor-pointer"
          >
            ›
          </button>
        </div>
      </div>

      {isMonthOpen ? (
        <div className="pt-1">
          <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
            {dayLabels.map((lbl, i) => (
              <span key={i} className="text-[10px] font-medium text-[var(--text-shell-muted)] lowercase">
                {lbl}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {monthCells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} className="h-9" />;
              const isSelected = cell.key === selectedDate;
              const isToday = cell.key === todayKey;
              const dayLogs = logsByDate[cell.key] || {};
              const hasActivity = Object.values(dayLogs).some((v) => v > 0);

              return (
                <button
                  key={cell.key}
                  onClick={() => {
                    onSelectDate(cell.key);
                    setIsMonthOpen(false);
                  }}
                  className={`h-9 rounded-2xl flex flex-col items-center justify-center text-xs tabular-nums transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] font-bold shadow-xs'
                      : isToday
                      ? 'border border-[var(--text-shell)] text-[var(--text-shell)] font-semibold'
                      : 'text-[var(--text-shell)] hover:bg-[var(--paper-surface)]/10'
                  }`}
                >
                  <span>{cell.dayNumber}</span>
                  <span
                    className={`w-1 h-1 rounded-full mt-0.5 ${
                      hasActivity
                        ? isSelected
                          ? 'bg-[var(--ink-primary)]'
                          : 'bg-[var(--folder-surface)]'
                        : 'bg-transparent'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-1.5">
          {weekDays.map((day) => {
            const isSelected = day.key === selectedDate;
            const isToday = day.key === todayKey;

            return (
              <button
                key={day.key}
                onClick={() => onSelectDate(day.key)}
                className={`flex flex-col items-center justify-between py-2 rounded-full transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-md scale-105'
                    : 'bg-[var(--paper-surface)]/5 text-[var(--text-shell-muted)] hover:bg-[var(--paper-surface)]/10'
                }`}
              >
                <span className="text-[10px] lowercase font-medium mb-1.5">{day.label}</span>
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold tabular-nums ${
                    isSelected
                      ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)]'
                      : isToday
                      ? 'border border-[var(--text-shell)] text-[var(--text-shell)]'
                      : 'text-[var(--text-shell)]'
                  }`}
                >
                  {day.dayNumber}
                </span>
                <span
                  className={`w-1 h-1 rounded-full mt-1.5 ${
                    isSelected ? 'bg-[var(--ink-primary)]' : 'bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}