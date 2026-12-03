import { useState, useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { storageService } from '../../services/storageService';

const DEFAULT_SETTINGS = {
  notificationsEnabled: false,
  reminderLeadMinutes: 10,
  nightCheckInTime: '22:00',
  soundEffects: true,
};

export function SettingsAccordion({ userId, onOpenPlus, onReloadWorkspace }) {
  const {
    themeId,
    setThemeId,
    themes,
    currentTheme,
    customColors,
    saveCustomTheme,
  } = useTheme();
  const { isPlus, trialDaysLeft } = useAuth();
  const { lang, setLang, t } = useLanguage();

  const [openSection, setOpenSection] = useState(null);
  const [draftColors, setDraftColors] = useState(customColors);
  const [settings, setSettings] = useState(() =>
    storageService.get('dossier_app_settings', DEFAULT_SETTINGS)
  );
  const [notifStatus, setNotifStatus] = useState('');
  const [backupStatus, setBackupStatus] = useState('');

  const importInputRef = useRef(null);

  useEffect(() => {
    storageService.set('dossier_app_settings', settings);
  }, [settings]);

  const toggleSection = (id) => {
    setOpenSection((prev) => (prev === id ? null : id));
  };

  const handleSelectTheme = (theme) => {
    if (theme.isPremium && !isPlus) {
      onOpenPlus?.();
      return;
    }
    setThemeId(theme.id);
  };

  const handleApplyCustomPalette = () => {
    if (!isPlus) {
      onOpenPlus?.();
      return;
    }
    saveCustomTheme(draftColors);
  };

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
      version: 2,
      exportedAt: new Date().toISOString(),
      habits: storageService.getForUser(userId, 'dossier_habits_v2', []),
      logs: storageService.getForUser(userId, 'dossier_habit_logs', {}),
      quickTasks: storageService.getForUser(userId, 'dossier_quick_tasks', {}),
      routines: storageService.getForUser(userId, 'dossier_gym_routines', {}),
      workoutHistory: storageService.getForUser(userId, 'dossier_workout_history', []),
      meals: storageService.getForUser(userId, 'dossier_meals_log', {}),
      weights: storageService.getForUser(userId, 'dossier_weight_logs', []),
      heightCm: storageService.getForUser(userId, 'dossier_height_cm', 168),
      kcalGoal: storageService.getForUser(userId, 'dossier_kcal_goal', 1900),
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dossier-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupStatus('copia descargada ✓');
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed.habits) storageService.setForUser(userId, 'dossier_habits_v2', parsed.habits);
        if (parsed.logs) storageService.setForUser(userId, 'dossier_habit_logs', parsed.logs);
        if (parsed.quickTasks) storageService.setForUser(userId, 'dossier_quick_tasks', parsed.quickTasks);
        if (parsed.routines) storageService.setForUser(userId, 'dossier_gym_routines', parsed.routines);
        if (parsed.workoutHistory) storageService.setForUser(userId, 'dossier_workout_history', parsed.workoutHistory);
        if (parsed.meals) storageService.setForUser(userId, 'dossier_meals_log', parsed.meals);
        if (parsed.weights) storageService.setForUser(userId, 'dossier_weight_logs', parsed.weights);
        if (parsed.heightCm) storageService.setForUser(userId, 'dossier_height_cm', parsed.heightCm);
        if (parsed.kcalGoal) storageService.setForUser(userId, 'dossier_kcal_goal', parsed.kcalGoal);

        setBackupStatus('datos restaurados ✓');
        setTimeout(() => onReloadWorkspace?.(), 500);
      } catch {
        setBackupStatus('archivo .json no válido');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-2.5">
      {/* 1. APARIENCIA, PALETAS E IDIOMA */}
      <div className="bg-[var(--folder-surface)] text-[var(--ink-primary)] rounded-[26px] overflow-hidden shadow-sm">
        <button
          type="button"
          onClick={() => toggleSection('themes')}
          className="w-full p-4 flex items-center justify-between text-left cursor-pointer"
        >
          <div>
            <p className="text-xs font-bold lowercase">{t('appearanceTitle')}</p>
            <p className="text-[11px] text-[var(--ink-secondary)] lowercase mt-0.5">
              {currentTheme.name} · {lang === 'es' ? 'español' : 'english'}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex -space-x-1">
              {currentTheme.swatches.map((hex, i) => (
                <span
                  key={`${hex}-${i}`}
                  className="w-4 h-4 rounded-full border border-black/20"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <span className="text-xs">{openSection === 'themes' ? '▴' : '▾'}</span>
          </div>
        </button>

        {openSection === 'themes' && (
          <div className="px-4 pb-4 space-y-2.5 border-t border-black/8 pt-3">
            {/* Selector de idioma ES / EN */}
            <div className="bg-[var(--paper-surface)] rounded-2xl p-3 flex items-center justify-between border border-black/10">
              <span className="text-xs font-semibold lowercase">{t('languageLabel')}</span>
              <div className="flex bg-black/6 p-0.5 rounded-full text-[11px]">
                {[
                  { id: 'es', label: 'español' },
                  { id: 'en', label: 'english' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLang(item.id)}
                    className={`px-3 py-1 rounded-full lowercase transition-all cursor-pointer ${
                      lang === item.id
                        ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] font-semibold'
                        : 'text-[var(--ink-secondary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {Object.values(themes).map((theme) => {
              const isSelected = themeId === theme.id;
              const isLocked = theme.isPremium && !isPlus;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => handleSelectTheme(theme)}
                  className={`w-full flex items-center justify-between p-3 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] border-[var(--ink-primary)]'
                      : 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-black/10'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold lowercase">
                      {theme.name}
                    </span>
                    {isLocked && (
                      <span className="text-[10px] bg-black/8 px-2 py-0.5 rounded-full lowercase">
                        dossier+ ✦
                      </span>
                    )}
                  </div>
                  <div className="flex -space-x-1">
                    {theme.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="w-4 h-4 rounded-full border border-black/25"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </button>
              );
            })}

            {/* Creador de paleta propia (dossier+) */}
            <div className="bg-[var(--paper-surface)] rounded-2xl p-3.5 space-y-3 border border-black/10 mt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold lowercase">
                  {lang === 'es' ? 'paleta personalizada' : 'custom palette'}
                </span>
                {!isPlus && (
                  <span className="text-[10px] bg-black/8 px-2 py-0.5 rounded-full lowercase">
                    dossier+ ✦
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 text-[11px]">
                {[
                  { key: 'bg', label: lang === 'es' ? 'fondo' : 'bg' },
                  { key: 'folder', label: lang === 'es' ? 'carpeta' : 'folder' },
                  { key: 'ink', label: lang === 'es' ? 'tinta' : 'ink' },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between bg-black/5 rounded-full px-3 py-1.5 cursor-pointer"
                  >
                    <span className="lowercase">{item.label}</span>
                    <input
                      type="color"
                      value={draftColors[item.key]}
                      onChange={(e) =>
                        setDraftColors((prev) => ({
                          ...prev,
                          [item.key]: e.target.value,
                        }))
                      }
                      className="w-5 h-5 rounded-full border-0 bg-transparent cursor-pointer"
                    />
                  </label>
                ))}
              </div>

              <button
                type="button"
                onClick={handleApplyCustomPalette}
                className={`w-full py-2 rounded-full text-xs font-semibold lowercase cursor-pointer ${
                  themeId === 'custom'
                    ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)]'
                    : 'bg-black/8 text-[var(--ink-primary)] hover:bg-black/12'
                }`}
              >
                {isPlus
                  ? lang === 'es'
                    ? 'aplicar mi paleta'
                    : 'apply custom palette'
                  : lang === 'es'
                  ? 'desbloquear paleta custom'
                  : 'unlock custom palette'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 2. NOTIFICACIONES Y RECORDATORIOS */}
      <div className="bg-[var(--folder-surface)] text-[var(--ink-primary)] rounded-[26px] overflow-hidden shadow-sm">
        <button
          type="button"
          onClick={() => toggleSection('notifs')}
          className="w-full p-4 flex items-center justify-between text-left cursor-pointer"
        >
          <div>
            <p className="text-xs font-bold lowercase">{t('notifsTitle')}</p>
            <p className="text-[11px] text-[var(--ink-secondary)] lowercase mt-0.5">
              {settings.notificationsEnabled
                ? `${t('notifsActive')} · ${settings.reminderLeadMinutes} min`
                : t('notifsOff')}
            </p>
          </div>
          <span className="text-xs">{openSection === 'notifs' ? '▴' : '▾'}</span>
        </button>

        {openSection === 'notifs' && (
          <div className="px-4 pb-4 pt-3 border-t border-black/8 space-y-3">
            <div className="bg-[var(--paper-surface)] rounded-2xl p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium lowercase">
                  {lang === 'es' ? 'avisos de hábitos 24h' : '24h habit reminders'}
                </span>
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
                <p className="text-[11px] bg-black/5 px-3 py-1 rounded-full lowercase">
                  {notifStatus}
                </p>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-black/8">
                <span className="text-xs lowercase">
                  {lang === 'es' ? 'anticipar aviso' : 'lead time'}
                </span>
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
                  <option value={0}>0 min</option>
                  <option value={5}>5 min</option>
                  <option value={10}>10 min</option>
                  <option value={30}>30 min</option>
                </select>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-black/8">
                <span className="text-xs lowercase">
                  {lang === 'es' ? 'recordatorio de cierre diario' : 'daily wrap-up reminder'}
                </span>
                <input
                  type="time"
                  value={settings.nightCheckInTime}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, nightCheckInTime: e.target.value }))
                  }
                  className="bg-black/6 rounded-full px-3 py-1 text-xs tabular-nums focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. SONIDOS, PLAN Y EXPORTAR / IMPORTAR BACKUP */}
      <div className="bg-[var(--folder-surface)] text-[var(--ink-primary)] rounded-[26px] overflow-hidden shadow-sm">
        <button
          type="button"
          onClick={() => toggleSection('system')}
          className="w-full p-4 flex items-center justify-between text-left cursor-pointer"
        >
          <div>
            <p className="text-xs font-bold lowercase">{t('systemTitle')}</p>
            <p className="text-[11px] text-[var(--ink-secondary)] lowercase mt-0.5">
              {isPlus ? `dossier+ (${trialDaysLeft}d)` : 'free · backup .json'}
            </p>
          </div>
          <span className="text-xs">{openSection === 'system' ? '▴' : '▾'}</span>
        </button>

        {openSection === 'system' && (
          <div className="px-4 pb-4 pt-3 border-t border-black/8 space-y-2.5">
            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportBackup}
              className="hidden"
            />

            <div className="bg-[var(--paper-surface)] rounded-2xl p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs lowercase">
                  {lang === 'es' ? 'efectos de sonido suaves' : 'soft sound effects'}
                </span>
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

              <button
                type="button"
                onClick={onOpenPlus}
                className="w-full flex items-center justify-between text-xs pt-2.5 border-t border-black/8 font-semibold lowercase cursor-pointer"
              >
                <span>
                  {isPlus
                    ? `dossier+ (${trialDaysLeft}d)`
                    : lang === 'es'
                    ? 'probar dossier+ 7 días gratis'
                    : 'try dossier+ 7 days free'}
                </span>
                <span>→</span>
              </button>

              <button
                type="button"
                onClick={handleExportBackup}
                className="w-full flex items-center justify-between text-xs pt-2.5 border-t border-black/8 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] lowercase cursor-pointer"
              >
                <span>{t('exportBackup')}</span>
                <span>↓</span>
              </button>

              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="w-full flex items-center justify-between text-xs pt-2.5 border-t border-black/8 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] lowercase cursor-pointer"
              >
                <span>{t('importBackup')}</span>
                <span>↑</span>
              </button>

              {backupStatus && (
                <p className="text-[11px] bg-black/5 px-3 py-1 rounded-full text-center lowercase">
                  {backupStatus}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}