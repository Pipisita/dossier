import { useState, useEffect, useMemo } from 'react';
import { storageService } from '../services/storageService';
import { playPopSound } from '../utils/soundEffects';

export function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

const DEFAULT_HABITS = [
  {
    id: 'h-1',
    time: '08:00',
    title: 'morning skincare',
    subtitle: 'protector solar + hidratación',
    category: 'HEALTH',
    icon: '♡',
    iconColor: null,
    frequency: 'daily',
    weekDays: [1, 2, 3, 4, 5, 6, 0],
    monthDay: 1,
    target: 1,
    step: 1,
    unit: '',
    streak: 12,
    isEssential: true,
  },
  {
    id: 'h-2',
    time: '15:00',
    title: 'drink water',
    subtitle: 'hidratación diaria',
    category: 'HEALTH',
    icon: '◈',
    iconColor: null,
    frequency: 'daily',
    weekDays: [1, 2, 3, 4, 5, 6, 0],
    monthDay: 1,
    target: 2000,
    step: 500,
    unit: 'ml',
    streak: 12,
    isEssential: true,
  },
];

export function useHabits(userId) {
  const todayKey = useMemo(() => formatDateKey(new Date()), []);
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [lowBatteryMode, setLowBatteryMode] = useState(false);

  const [habits, setHabits] = useState(() => {
    const saved = storageService.getForUser(userId, 'dossier_habits_v2', DEFAULT_HABITS);
    return saved.map((h) => ({
      ...h,
      time: h.time !== undefined ? h.time : '',
      icon: !h.icon || h.icon === '💧' ? '♡' : h.icon,
      iconColor: h.iconColor || null,
      frequency: h.frequency || 'daily',
      weekDays: h.weekDays || [1, 2, 3, 4, 5, 6, 0],
      monthDay: h.monthDay || 1,
    }));
  });

  const [logsByDate, setLogsByDate] = useState(() =>
    storageService.getForUser(userId, 'dossier_habit_logs', {})
  );

  const [entriesByDate, setEntriesByDate] = useState(() =>
    storageService.getForUser(userId, 'dossier_daily_entries', {
      [todayKey]: {
        mood: 'FOCUSED',
        note: 'mantener el foco en lo importante y respetar los descansos.',
      },
    })
  );

  useEffect(() => {
    storageService.setForUser(userId, 'dossier_habits_v2', habits);
  }, [userId, habits]);

  useEffect(() => {
    storageService.setForUser(userId, 'dossier_habit_logs', logsByDate);
  }, [userId, logsByDate]);

  useEffect(() => {
    storageService.setForUser(userId, 'dossier_daily_entries', entriesByDate);
  }, [userId, entriesByDate]);

  const currentDayLogs = logsByDate[selectedDate] || {};
  const todayLogs = logsByDate[todayKey] || {};
  const currentEntry = entriesByDate[selectedDate] || { mood: 'FOCUSED', note: '' };

  const incrementHabit = (habitId) => {
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;

    const currentVal = currentDayLogs[habitId] || 0;
    const nextVal =
      currentVal >= habit.target ? 0 : Math.min(habit.target, currentVal + habit.step);

    if (nextVal > currentVal) {
      playPopSound();
    }

    setLogsByDate((prev) => ({
      ...prev,
      [selectedDate]: {
        ...(prev[selectedDate] || {}),
        [habitId]: nextVal,
      },
    }));
  };

  const addHabit = (fields) => {
    const newHabit = {
      id: `h-${Date.now()}`,
      time: fields.time || '',
      title: fields.title.trim(),
      subtitle: fields.subtitle.trim() || 'hábito diario',
      category: fields.category || 'HEALTH',
      icon: fields.icon || '♡',
      iconColor: fields.iconColor || null,
      frequency: fields.frequency || 'daily',
      weekDays: fields.weekDays?.length ? fields.weekDays : [1, 2, 3, 4, 5, 6, 0],
      monthDay: Number(fields.monthDay) || 1,
      target: Number(fields.target) || 1,
      step: Number(fields.step) || 1,
      unit: fields.unit || '',
      streak: 1,
      isEssential: Boolean(fields.isEssential),
    };
    setHabits((prev) => [...prev, newHabit]);
  };

  const editHabit = (habitId, updatedFields) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === habitId
          ? {
              ...h,
              ...updatedFields,
              target: Number(updatedFields.target) || 1,
              step: Number(updatedFields.step) || 1,
              monthDay: Number(updatedFields.monthDay) || 1,
            }
          : h
      )
    );
  };

  const updateHabitTime = (habitId, newTime) => {
    setHabits((prev) =>
      prev.map((h) => (h.id === habitId ? { ...h, time: newTime } : h))
    );
  };

  const deleteHabit = (habitId) => {
    setHabits((prev) => prev.filter((h) => h.id !== habitId));
  };

  const updateMood = (mood) => {
    setEntriesByDate((prev) => ({
      ...prev,
      [selectedDate]: {
        ...currentEntry,
        mood,
      },
    }));
  };

  const updateNote = (note) => {
    setEntriesByDate((prev) => ({
      ...prev,
      [selectedDate]: {
        ...currentEntry,
        note,
      },
    }));
  };

  const scheduledForSelectedDate = useMemo(() => {
    const dateObj = parseDateKey(selectedDate);
    const dayOfWeek = dateObj.getDay();
    const dayOfMonth = dateObj.getDate();

    return habits.filter((h) => {
      if (h.frequency === 'weekly') {
        return (h.weekDays || []).includes(dayOfWeek);
      }
      if (h.frequency === 'monthly') {
        return Number(h.monthDay) === dayOfMonth;
      }
      return true;
    });
  }, [habits, selectedDate]);

  const visibleHabits = useMemo(() => {
    return scheduledForSelectedDate.filter((h) => {
      if (lowBatteryMode && !h.isEssential) return false;
      if (selectedCategory !== 'ALL' && h.category !== selectedCategory) return false;
      return true;
    });
  }, [scheduledForSelectedDate, lowBatteryMode, selectedCategory]);

  const dailyProgress = useMemo(() => {
    const baseList = lowBatteryMode
      ? scheduledForSelectedDate.filter((h) => h.isEssential)
      : scheduledForSelectedDate;
    if (baseList.length === 0) return 0;
    const completed = baseList.filter((h) => (currentDayLogs[h.id] || 0) >= h.target).length;
    return Math.round((completed / baseList.length) * 100);
  }, [scheduledForSelectedDate, currentDayLogs, lowBatteryMode]);

  const streakCount = useMemo(() => {
    const hasCompletedHabitOnDay = (dateKey) => {
      const dayLog = logsByDate[dateKey];
      if (!dayLog) return false;
      return habits.some((h) => (dayLog[h.id] || 0) >= h.target);
    };

    let streak = 0;
    const cursor = new Date();

    if (!hasCompletedHabitOnDay(formatDateKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }

    while (hasCompletedHabitOnDay(formatDateKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    return streak;
  }, [logsByDate, habits]);

  return {
    todayKey,
    selectedDate,
    setSelectedDate,
    selectedCategory,
    setSelectedCategory,
    lowBatteryMode,
    setLowBatteryMode,
    habits,
    visibleHabits,
    logsByDate,
    currentDayLogs,
    todayLogs,
    dailyProgress,
    streakCount,
    incrementHabit,
    addHabit,
    editHabit,
    updateHabitTime,
    deleteHabit,
    currentEntry,
    updateMood,
    updateNote,
  };
}