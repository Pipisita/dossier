import { useEffect, useRef } from 'react';
import { storageService } from '../services/storageService';

function parseTimeToMinutes(timeStr) {
  if (!timeStr || !timeStr.includes(':')) return null;
  const [hh, mm] = timeStr.split(':').map(Number);
  if (isNaN(hh) || isNaN(mm)) return null;
  return hh * 60 + mm;
}

export function useNotifications({ habits, currentDayLogs, todayKey }) {
  const notifiedRef = useRef(new Set());

  useEffect(() => {
    const checkReminders = () => {
      if (typeof window === 'undefined' || !('Notification' in window)) return;
      if (Notification.permission !== 'granted') return;

      const settings = storageService.get('dossier_app_settings', {
        notificationsEnabled: false,
        reminderLeadMinutes: 10,
        nightCheckInTime: '22:00',
      });

      if (!settings.notificationsEnabled) return;

      const now = new Date();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const lead = Number(settings.reminderLeadMinutes) || 0;

      // 1. Avisos de hábitos programados para hoy
      habits.forEach((habit) => {
        const habitMins = parseTimeToMinutes(habit.time);
        if (habitMins === null) return;

        const isCompleted = (currentDayLogs[habit.id] || 0) >= habit.target;
        if (isCompleted) return;

        const triggerMins = (habitMins - lead + 1440) % 1440;
        const alertKey = `${todayKey}-${habit.id}-${triggerMins}`;

        if (nowMinutes === triggerMins && !notifiedRef.current.has(alertKey)) {
          notifiedRef.current.add(alertKey);
          const timeNote = lead > 0 ? `en ${lead} min (${habit.time})` : `ahora (${habit.time})`;
          new Notification(`dossier. · ${habit.title}`, {
            body: `${timeNote} — ${habit.subtitle || 'ritual programado'}`,
          });
        }
      });

      // 2. Aviso de cierre diario y brain dump
      const nightMins = parseTimeToMinutes(settings.nightCheckInTime);
      if (nightMins !== null) {
        const nightKey = `${todayKey}-night-${nightMins}`;
        if (nowMinutes === nightMins && !notifiedRef.current.has(nightKey)) {
          notifiedRef.current.add(nightKey);
          new Notification('dossier. · cierre del día', {
            body: 'revisá tus rituales de hoy y anotá tu brain dump nocturno ☾',
          });
        }
      }
    };

    checkReminders();
    const interval = setInterval(checkReminders, 20000);
    return () => clearInterval(interval);
  }, [habits, currentDayLogs, todayKey]);
}