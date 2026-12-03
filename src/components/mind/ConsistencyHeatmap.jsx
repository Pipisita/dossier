import { useState, useMemo } from 'react';
import { FolderCard } from '../ui/FolderCard';
import { formatDateKey } from '../../hooks/useHabits';
import { useLanguage } from '../../context/LanguageContext';

export function ConsistencyHeatmap({ habits = [], logsByDate = {} }) {
  const { lang, t } = useLanguage();
  const [monthOffset, setMonthOffset] = useState(0);

  const dayHeaders =
    lang === 'es' ? ['l', 'm', 'x', 'j', 'v', 's', 'd'] : ['m', 't', 'w', 't', 'f', 's', 's'];
  const locale = lang === 'es' ? 'es-ES' : 'en-US';

  const viewDate = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  }, [monthOffset]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const monthLabel = viewDate
    .toLocaleDateString(locale, { month: 'long' })
    .toLowerCase();

  const { cells, activeDaysCount, perfectDaysCount } = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const list = [];
    for (let i = 0; i < startOffset; i++) {
      list.push(null);
    }

    let active = 0;
    let perfect = 0;

    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, month, d);
      const key = formatDateKey(dateObj);
      const dayOfWeek = dateObj.getDay();
      const dayLogs = logsByDate[key] || {};

      const scheduled = habits.filter((h) => {
        if (h.frequency === 'weekly') return (h.weekDays || []).includes(dayOfWeek);
        if (h.frequency === 'monthly') return Number(h.monthDay) === d;
        return true;
      });

      const total = scheduled.length;
      const done = scheduled.filter((h) => (dayLogs[h.id] || 0) >= h.target).length;
      const ratio = total > 0 ? done / total : 0;

      if (done > 0) active += 1;
      if (total > 0 && done === total) perfect += 1;

      list.push({
        key,
        dayNumber: d,
        ratio,
        done,
        total,
      });
    }

    return {
      cells: list,
      activeDaysCount: active,
      perfectDaysCount: perfect,
    };
  }, [year, month, habits, logsByDate]);

  const getIntensityClass = (ratio) => {
    if (ratio <= 0) return 'bg-black/6 text-[var(--ink-secondary)]/70';
    if (ratio < 0.5) return 'bg-[var(--ink-primary)]/25 text-[var(--ink-primary)] font-medium';
    if (ratio < 1) return 'bg-[var(--ink-primary)]/60 text-[var(--paper-surface)] font-semibold';
    return 'bg-[var(--ink-primary)] text-[var(--paper-surface)] font-bold shadow-2xs';
  };

  return (
    <FolderCard
      tabLabel={t('tabConsistency')}
      subtitle={`${activeDaysCount}${t('activeDays')}`}
      action={
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMonthOffset((m) => m - 1)}
            className="w-6 h-6 rounded-full bg-[var(--paper-surface)] text-xs flex items-center justify-center cursor-pointer"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => setMonthOffset((m) => m + 1)}
            disabled={monthOffset >= 0}
            className="w-6 h-6 rounded-full bg-[var(--paper-surface)] text-xs flex items-center justify-center disabled:opacity-35 cursor-pointer"
          >
            ›
          </button>
        </div>
      }
    >
      <div className="bg-[var(--paper-surface)] rounded-[24px] p-4 space-y-3 shadow-[0_4px_14px_rgba(0,0,0,0.04)]">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold lowercase">
            {monthLabel}{' '}
            <span className="text-xs font-normal text-[var(--ink-secondary)] tabular-nums">
              {year}
            </span>
          </span>

          <span className="text-[11px] text-[var(--ink-secondary)] tabular-nums lowercase">
            {perfectDaysCount} {t('days100')}
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center">
          {dayHeaders.map((lbl, idx) => (
            <span
              key={idx}
              className="text-[10px] font-medium text-[var(--ink-secondary)] lowercase"
            >
              {lbl}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((cell, idx) => {
            if (!cell) return <div key={`empty-${idx}`} className="aspect-square" />;

            return (
              <div
                key={cell.key}
                title={`${cell.key}: ${cell.done}/${cell.total} ${t('completedTooltip')}`}
                className={`aspect-square rounded-xl flex items-center justify-center text-[11px] tabular-nums transition-colors select-none ${getIntensityClass(
                  cell.ratio
                )}`}
              >
                {cell.dayNumber}
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-1.5 pt-1 text-[10px] text-[var(--ink-secondary)] lowercase">
          <span>{t('lessLabel')}</span>
          <span className="w-2.5 h-2.5 rounded-xs bg-black/6" />
          <span className="w-2.5 h-2.5 rounded-xs bg-[var(--ink-primary)]/25" />
          <span className="w-2.5 h-2.5 rounded-xs bg-[var(--ink-primary)]/60" />
          <span className="w-2.5 h-2.5 rounded-xs bg-[var(--ink-primary)]" />
          <span>100%</span>
        </div>
      </div>
    </FolderCard>
  );
}