import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FolderCard } from '../ui/FolderCard';

const FOCUS_TAGS = [
  { id: 'habits', label: 'hábitos 24h' },
  { id: 'fitness', label: 'fitness' },
  { id: 'study', label: 'estudio' },
  { id: 'mind', label: 'bienestar' },
];

const SPORT_TAGS = [
  { id: 'gym', label: 'gimnasio' },
  { id: 'pilates', label: 'pilates' },
  { id: 'running', label: 'running' },
  { id: 'yoga', label: 'yoga' },
];

export function ProfileCard({ onOpenPlus, onPreferencesUpdated }) {
  const {
    user,
    profile,
    isPlus,
    trialDaysLeft,
    updateUserName,
    updateProfile,
    logout,
  } = useAuth();

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name || '');

  const [isEditingPrefs, setIsEditingPrefs] = useState(false);
  const [focuses, setFocuses] = useState(profile?.focuses || ['habits']);
  const [doesSport, setDoesSport] = useState(Boolean(profile?.doesSport));
  const [sportType, setSportType] = useState(profile?.sportType || 'gym');
  const [syncRoutine, setSyncRoutine] = useState(false);

  const handleSaveName = (e) => {
    e.preventDefault();
    if (nameInput.trim()) {
      updateUserName(nameInput);
    }
    setIsEditingName(false);
  };

  const openPrefsEditor = () => {
    setFocuses(profile?.focuses || ['habits']);
    setDoesSport(Boolean(profile?.doesSport));
    setSportType(profile?.sportType || 'gym');
    setSyncRoutine(false);
    setIsEditingPrefs((prev) => !prev);
  };

  const toggleFocus = (id) => {
    setFocuses((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((f) => f !== id)
          : prev
        : [...prev, id]
    );
  };

  const handleSavePrefs = () => {
    updateProfile({ focuses, doesSport, sportType }, syncRoutine);
    setIsEditingPrefs(false);
    if (syncRoutine) {
      onPreferencesUpdated?.();
    }
  };

  return (
    <FolderCard
      tabLabel="00 // profile & account"
      action={
        <button
          onClick={logout}
          className="text-[11px] text-[var(--ink-primary)] bg-[var(--paper-surface)] px-3 py-1 rounded-full lowercase font-medium shadow-xs hover:opacity-90 cursor-pointer"
        >
          cerrar sesión
        </button>
      }
    >
      <div className="bg-[var(--paper-surface)] rounded-[22px] p-3.5 space-y-3">
        {/* Datos principales */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-[var(--ink-primary)] text-[var(--paper-surface)] flex items-center justify-center font-semibold text-base lowercase shrink-0">
              {user?.name?.charAt(0) || 'd'}
            </div>

            <div className="min-w-0">
              {isEditingName ? (
                <form onSubmit={handleSaveName} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-28 border-b border-[var(--ink-primary)] text-sm font-semibold lowercase bg-transparent focus:outline-none"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="text-[10px] bg-[var(--ink-primary)] text-[var(--paper-surface)] px-2 py-0.5 rounded-full lowercase cursor-pointer"
                  >
                    ok
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-bold lowercase truncate">{user?.name}</p>
                  <button
                    onClick={() => {
                      setNameInput(user?.name || '');
                      setIsEditingName(true);
                    }}
                    title="editar nombre"
                    className="text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    ✎
                  </button>
                </div>
              )}
              <p className="text-[11px] text-[var(--ink-secondary)] lowercase truncate">
                {user?.email}
              </p>
            </div>
          </div>

          <button
            onClick={onOpenPlus}
            className={`shrink-0 text-[11px] px-3 py-1.5 rounded-full font-semibold lowercase cursor-pointer transition-transform hover:scale-105 ${
              isPlus
                ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)]'
                : 'bg-black/8 text-[var(--ink-primary)]'
            }`}
          >
            {isPlus ? `dossier+ (${trialDaysLeft}d)` : 'plan free · upgrade'}
          </button>
        </div>

        {/* Vista de preferencias actuales + botón editar */}
        <div className="pt-2.5 border-t border-black/10 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(profile?.focuses || ['habits']).map((tag) => (
              <span
                key={tag}
                className="text-[10px] bg-black/6 px-2.5 py-0.5 rounded-full lowercase font-medium"
              >
                {tag}
              </span>
            ))}
            {profile?.doesSport && profile?.sportType && (
              <span className="text-[10px] bg-[var(--ink-primary)] text-[var(--paper-surface)] px-2.5 py-0.5 rounded-full lowercase font-medium">
                ▲ {profile.sportType}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={openPrefsEditor}
            className="text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] underline underline-offset-2 lowercase shrink-0 cursor-pointer"
          >
            {isEditingPrefs ? 'cerrar' : 'editar preferencias'}
          </button>
        </div>

        {/* Editor desplegable de preferencias */}
        {isEditingPrefs && (
          <div className="pt-3 border-t border-black/10 space-y-3">
            <div>
              <span className="text-[10px] text-[var(--ink-secondary)] lowercase block mb-1.5">
                enfoques principales
              </span>
              <div className="flex flex-wrap gap-1.5">
                {FOCUS_TAGS.map((f) => {
                  const active = focuses.includes(f.id);
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => toggleFocus(f.id)}
                      className={`text-[11px] px-3 py-1 rounded-full lowercase cursor-pointer ${
                        active
                          ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] font-medium'
                          : 'bg-black/6 text-[var(--ink-primary)]'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] text-[var(--ink-secondary)] lowercase">
                  actividad física
                </span>
                <button
                  type="button"
                  onClick={() => setDoesSport((s) => !s)}
                  className={`text-[10px] px-2.5 py-0.5 rounded-full lowercase cursor-pointer ${
                    doesSport
                      ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)]'
                      : 'bg-black/8 text-[var(--ink-secondary)]'
                  }`}
                >
                  {doesSport ? 'activo' : 'inactivo'}
                </button>
              </div>

              {doesSport && (
                <div className="grid grid-cols-4 gap-1">
                  {SPORT_TAGS.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setSportType(sp.id)}
                      className={`text-[10px] py-1.5 rounded-full lowercase cursor-pointer ${
                        sportType === sp.id
                          ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] font-medium'
                          : 'bg-black/6 text-[var(--ink-primary)]'
                      }`}
                    >
                      {sp.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {doesSport && (
              <label className="flex items-center gap-2 text-[11px] text-[var(--ink-secondary)] lowercase cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncRoutine}
                  onChange={(e) => setSyncRoutine(e.target.checked)}
                  className="accent-[var(--ink-primary)]"
                />
                aplicar nueva rutina base en pestaña body
              </label>
            )}

            <button
              type="button"
              onClick={handleSavePrefs}
              className="w-full bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-medium py-2 rounded-full lowercase cursor-pointer"
            >
              guardar preferencias
            </button>
          </div>
        )}
      </div>
    </FolderCard>
  );
}