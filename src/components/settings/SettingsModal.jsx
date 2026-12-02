import { useState, useEffect } from 'react';
import { storageService } from '../../services/storageService';
import { useAuth } from '../../context/AuthContext';

const DEFAULT_SETTINGS = {
  notificationsEnabled: false,
  reminderLeadMinutes: 10,
  nightCheckInTime: '22:00',
  soundEffects: true,
};

export function SettingsModal({ isOpen, userId, onClose, onOpenPlus }) {
  const { isPlus, trialDaysLeft } = useAuth();
  const [settings, setSettings] = useState(() =>
    storageService.get('dossier_app_settings', DEFAULT_SETTINGS)
  );
  const [notifStatus, setNotifStatus] = useState('');

  useEffect(() => {
    storageService.set('dossier_app_settings', settings);
  }, [settings]);

  if (!isOpen) return null;

  const handleToggleNotifications = async () => {
    const nextVal = !settings.notificationsEnabled;

    if (nextVal && typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        const perm = await Notification.requestPermission();
        if (perm !== 'granted') {
          setNotifStatus('permiso bloqueado en el navegador');
          return;
        }
      } else if (Notification.permission === 'denied') {
        setNotifStatus('activá las notificaciones desde ajustes del navegador');
        return;
      }
      setNotifStatus('recordatorios activos ✓');
    } else {
      setNotifStatus('');
    }

    setSettings((prev) => ({ ...prev, notificationsEnabled: nextVal }));
  };

  const handleExportBackup = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      habits: storageService.getForUser(userId, 'dossier_habits_v2', []),
      logs: storageService.getForUser(userId, 'dossier_habit_logs', {}),
      routines: storageService.getForUser(userId, 'dossier_gym_routines', {}),
      weights: storageService.getForUser(userId, 'dossier_weight_logs', []),
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dossier-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[398px] bg-[var(--folder-surface)] paper-texture text-[var(--ink-primary)] rounded-[32px] p-5 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto no-scrollbar"
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="font-pixel text-[10px] text-[var(--ink-secondary)] lowercase">
              system // settings
            </span>
            <h3 className="text-xl font-bold lowercase tracking-tight">
              configuración
            </h3>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--paper-surface)] flex items-center justify-center text-sm cursor-pointer"
          >
            ×
          </button>
        </div>

        <div className="bg-[var(--paper-surface)] rounded-[24px] p-4 space-y-3">
          <p className="text-[11px] font-semibold text-[var(--ink-secondary)] lowercase">
            notificaciones & horarios
          </p>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold lowercase">avisos de hábitos 24h</p>
              <p className="text-[11px] text-[var(--ink-secondary)] lowercase">
                alerta cuando empieza cada tramo
              </p>
            </div>

            <button
              type="button"
              onClick={handleToggleNotifications}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                settings.notificationsEnabled ? 'bg-[var(--ink-primary)]' : 'bg-black/15'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-[var(--paper-surface)] transition-transform ${
                  settings.notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {notifStatus && (
            <p className="text-[11px] text-[var(--ink-primary)] bg-black/5 px-3 py-1 rounded-full lowercase">
              {notifStatus}
            </p>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-black/8">
            <span className="text-xs lowercase">anticipar aviso</span>
            <select
              value={settings.reminderLeadMinutes}
              onChange={(e) =>
                setSettings((p) => ({
                  ...p,
                  reminderLeadMinutes: Number(e.target.value),
                }))
              }
              className="bg-black/6 rounded-full px-3 py-1 text-xs tabular-nums lowercase focus:outline-none"
            >
              <option value={0}>a la hora exacta</option>
              <option value={5}>5 min antes</option>
              <option value={10}>10 min antes</option>
              <option value={30}>30 min antes</option>
            </select>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-black/8">
            <span className="text-xs lowercase">cierre & brain dump diario</span>
            <input
              type="time"
              value={settings.nightCheckInTime}
              onChange={(e) =>
                setSettings((p) => ({ ...p, nightCheckInTime: e.target.value }))
              }
              className="bg-black/6 rounded-full px-3 py-1 text-xs font-medium tabular-nums focus:outline-none"
            />
          </div>
        </div>

        <div className="bg-[var(--paper-surface)] rounded-[24px] p-4 space-y-3">
          <p className="text-[11px] font-semibold text-[var(--ink-secondary)] lowercase">
            interfaz & feedback
          </p>

          <div className="flex items-center justify-between">
            <span className="text-xs lowercase">sonidos suaves al completar</span>
            <button
              type="button"
              onClick={() =>
                setSettings((p) => ({ ...p, soundEffects: !p.soundEffects }))
              }
              className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                settings.soundEffects ? 'bg-[var(--ink-primary)]' : 'bg-black/15'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-[var(--paper-surface)] transition-transform ${
                  settings.soundEffects ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="bg-[var(--paper-surface)] rounded-[24px] p-4 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPlus?.();
            }}
            className="w-full flex items-center justify-between text-xs py-1 lowercase cursor-pointer"
          >
            <span className="font-semibold">
              {isPlus ? `suscripción dossier+ (${trialDaysLeft}d)` : 'probar dossier+ 7 días gratis'}
            </span>
            <span>→</span>
          </button>

          <div className="border-t border-black/8 pt-2.5">
            <button
              type="button"
              onClick={handleExportBackup}
              className="w-full flex items-center justify-between text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] lowercase cursor-pointer"
            >
              <span>exportar copia de seguridad (.json)</span>
              <span>↓</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}