import { useState } from 'react';
import { FolderCard } from '../ui/FolderCard';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { storageService } from '../../services/storageService';

const SPORT_TEMPLATES = {
  gym: {
    LUN: { focus: 'lower body // fuerza', exercises: [{ id: 'ex-1', name: 'sentadilla libre', sets: '4', reps: '8', weight: '40', done: false }] },
    MAR: { focus: 'upper push // tren superior', exercises: [{ id: 'ex-2', name: 'press inclinado', sets: '3', reps: '10', weight: '20', done: false }] },
    MIE: { focus: 'core & movilidad', exercises: [] },
    JUE: { focus: 'upper pull // espalda', exercises: [{ id: 'ex-3', name: 'jalón al pecho', sets: '4', reps: '10', weight: '35', done: false }] },
    VIE: { focus: 'glutes & full body', exercises: [{ id: 'ex-4', name: 'hip thrust', sets: '4', reps: '10', weight: '60', done: false }] },
    SAB: { focus: 'active recovery', exercises: [] },
    DOM: { focus: 'rest day', exercises: [] },
  },
  pilates: {
    LUN: { focus: 'pilates mat // core', exercises: [{ id: 'ex-p1', name: 'the hundred + roll up', sets: '3', reps: '12', weight: 'BW', done: false }] },
    MAR: { focus: 'movilidad & postura', exercises: [] },
    MIE: { focus: 'reformer / glúteos', exercises: [{ id: 'ex-p2', name: 'bridge + leg circles', sets: '3', reps: '15', weight: 'BW', done: false }] },
    JUE: { focus: 'stretching suave', exercises: [] },
    VIE: { focus: 'full body flow', exercises: [] },
    SAB: { focus: 'caminata ligera', exercises: [] },
    DOM: { focus: 'rest day', exercises: [] },
  },
  running: {
    LUN: { focus: 'rodaje suave 5k', exercises: [{ id: 'ex-r1', name: 'trote aeróbico', sets: '1', reps: '30 min', weight: 'BW', done: false }] },
    MAR: { focus: 'fuerza piernas', exercises: [] },
    MIE: { focus: 'series / intervalos', exercises: [{ id: 'ex-r2', name: 'pasadas 400m', sets: '6', reps: '400m', weight: 'BW', done: false }] },
    JUE: { focus: 'descanso activo', exercises: [] },
    VIE: { focus: 'trote regenerativo', exercises: [] },
    SAB: { focus: 'fondo largo 8k', exercises: [] },
    DOM: { focus: 'rest day', exercises: [] },
  },
  yoga: {
    LUN: { focus: 'vinyasa flow', exercises: [{ id: 'ex-y1', name: 'saludos al sol a + b', sets: '5', reps: 'ciclos', weight: 'BW', done: false }] },
    MAR: { focus: 'apertura de cadera', exercises: [] },
    MIE: { focus: 'power yoga // balance', exercises: [] },
    JUE: { focus: 'yin yoga restaurativo', exercises: [] },
    VIE: { focus: 'flow completo', exercises: [] },
    SAB: { focus: 'respiración & movilidad', exercises: [] },
    DOM: { focus: 'rest day', exercises: [] },
  },
};

export function ProfileCard({ onOpenPlus, onPreferencesUpdated }) {
  const { user, userId, isPlus, trialDaysLeft, logout, updatePreferences } = useAuth();
  const { t } = useLanguage();

  const [isEditing, setIsEditing] = useState(false);
  const [selectedFocuses, setSelectedFocuses] = useState(
    user?.preferences?.focuses || ['habits', 'fitness']
  );
  const [selectedSport, setSelectedSport] = useState(
    user?.preferences?.sport || 'gym'
  );
  const [resetRoutine, setResetRoutine] = useState(false);

  const focusOptions = [
    { id: 'habits', label: t('focusHabits') },
    { id: 'fitness', label: t('focusFitness') },
    { id: 'study', label: t('focusStudy') },
    { id: 'mind', label: t('focusMind') },
  ];

  const sportOptions = [
    { id: 'gym', label: t('sportGym') },
    { id: 'pilates', label: t('sportPilates') },
    { id: 'running', label: t('sportRunning') },
    { id: 'yoga', label: t('sportYoga') },
  ];

  const toggleFocus = (id) => {
    setSelectedFocuses((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  };

  const handleSavePreferences = (e) => {
    e.preventDefault();
    updatePreferences?.({
      focuses: selectedFocuses,
      sport: selectedSport,
    });

    if (resetRoutine && SPORT_TEMPLATES[selectedSport]) {
      storageService.setForUser(
        userId,
        'dossier_gym_routines',
        SPORT_TEMPLATES[selectedSport]
      );
    }

    setIsEditing(false);
    setResetRoutine(false);
    onPreferencesUpdated?.();
  };

  return (
    <FolderCard
      tabLabel={t('profileTab')}
      action={
        <button
          type="button"
          onClick={logout}
          className="text-[11px] bg-[var(--paper-surface)] text-[var(--ink-primary)] px-3 py-1 rounded-full lowercase font-medium shadow-xs cursor-pointer"
        >
          {t('logoutBtn')}
        </button>
      }
    >
      <div className="bg-[var(--paper-surface)] rounded-[24px] p-4 space-y-3 shadow-[0_4px_14px_rgba(0,0,0,0.04)]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-[var(--ink-primary)] text-[var(--paper-surface)] flex items-center justify-center text-xs font-bold shrink-0">
              {user?.name?.slice(0, 2).toLowerCase() || 'd.'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold lowercase truncate">
                {user?.name || 'dossier user'}
              </p>
              <p className="text-[11px] text-[var(--ink-secondary)] truncate">
                {user?.email || 'local@dossier.app'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPlus}
            className={`shrink-0 text-[10px] font-semibold px-3 py-1.5 rounded-full lowercase cursor-pointer ${
              isPlus
                ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)]'
                : 'bg-black/6 text-[var(--ink-primary)] hover:bg-black/10'
            }`}
          >
            {isPlus ? `dossier+ (${trialDaysLeft}d)` : t('upgradePlan')}
          </button>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-black/8">
          <div className="flex flex-wrap gap-1">
            {selectedFocuses.map((f) => {
              const found = focusOptions.find((item) => item.id === f);
              return (
                <span
                  key={f}
                  className="text-[10px] bg-black/5 px-2.5 py-0.5 rounded-full lowercase text-[var(--ink-secondary)]"
                >
                  {found ? found.label : f}
                </span>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            className="text-[11px] font-semibold text-[var(--ink-primary)] underline underline-offset-2 lowercase cursor-pointer shrink-0"
          >
            {isEditing ? t('closeBtnSimple') : t('editPrefs')}
          </button>
        </div>

        {isEditing && (
          <form onSubmit={handleSavePreferences} className="pt-2 space-y-3 border-t border-black/8">
            <div>
              <span className="text-[10px] text-[var(--ink-secondary)] lowercase block mb-1.5">
                {t('mainFocuses')}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {focusOptions.map((item) => {
                  const active = selectedFocuses.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleFocus(item.id)}
                      className={`py-2 px-3 rounded-xl text-[11px] lowercase flex items-center justify-between cursor-pointer ${
                        active
                          ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] font-semibold'
                          : 'bg-black/5 text-[var(--ink-primary)]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="text-[9px] opacity-75">
                        {active ? t('activeLabel') : t('inactiveLabel')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="text-[10px] text-[var(--ink-secondary)] lowercase block mb-1.5">
                {t('physicalActivity')}
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {sportOptions.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => setSelectedSport(sp.id)}
                    className={`py-1.5 rounded-full text-[11px] lowercase cursor-pointer ${
                      selectedSport === sp.id
                        ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] font-semibold'
                        : 'bg-black/5 text-[var(--ink-primary)]'
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-[11px] text-[var(--ink-secondary)] lowercase cursor-pointer">
              <input
                type="checkbox"
                checked={resetRoutine}
                onChange={(e) => setResetRoutine(e.target.checked)}
                className="accent-[var(--ink-primary)] rounded"
              />
              {t('applyNewRoutine')}
            </label>

            <button
              type="submit"
              className="w-full bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-semibold py-2.5 rounded-full lowercase cursor-pointer"
            >
              {t('savePrefs')}
            </button>
          </form>
        )}
      </div>
    </FolderCard>
  );
}