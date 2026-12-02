import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const FOCUS_OPTIONS = [
  { id: 'habits', title: 'hábitos & rutina 24h', desc: 'organizar horarios, agua y rituales diarios' },
  { id: 'fitness', title: 'fitness & nutrición', desc: 'entrenamiento, calorías y fotos de comidas' },
  { id: 'study', title: 'estudio & productividad', desc: 'bloques de enfoque y seguimiento de metas' },
  { id: 'mind', title: 'bienestar & vision board', desc: 'journaling, mood y tablero visual' },
];

const SPORT_OPTIONS = [
  { id: 'gym', label: 'gimnasio / pesas' },
  { id: 'pilates', label: 'pilates' },
  { id: 'running', label: 'correr / running' },
  { id: 'yoga', label: 'yoga / movilidad' },
];

export function OnboardingFlow({ onPlanApplied }) {
  const { user, completeOnboarding } = useAuth();
  const [step, setStep] = useState(1);

  const [focuses, setFocuses] = useState(['habits', 'fitness']);
  const [doesSport, setDoesSport] = useState(true);
  const [sportType, setSportType] = useState('gym');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');

  const toggleFocus = (id) => {
    setFocuses((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((f) => f !== id) : prev) : [...prev, id]
    );
  };

  const handleFinish = (withTrial) => {
    completeOnboarding(
      { focuses, doesSport, sportType, age, weight, height },
      withTrial
    );
    onPlanApplied?.();
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] flex justify-center">
      <main className="w-full max-w-[430px] min-h-screen bg-[var(--bg-shell)] sm:rounded-[44px] sm:my-4 sm:min-h-[840px] sm:border sm:border-[var(--border-shell)] px-5 py-8 flex flex-col justify-between text-[var(--text-shell)]">
        {/* Barra superior de progreso */}
        <div>
          <div className="flex items-center justify-between mb-3">
            {step > 1 ? (
              <button
                onClick={() => setStep((s) => s - 1)}
                className="text-xs text-[var(--text-shell-muted)] hover:text-[var(--text-shell)] lowercase cursor-pointer"
              >
                ← atrás
              </button>
            ) : (
              <span className="text-xs text-[var(--text-shell-muted)] lowercase">
                hola, {user?.name}
              </span>
            )}
            <span className="text-xs tabular-nums text-[var(--text-shell-muted)] lowercase">
              paso {step} de 4
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-all ${
                  idx <= step ? 'bg-[var(--text-shell)]' : 'bg-[var(--border-shell)]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* PASO 1: ENFOQUE PRINCIPAL */}
        {step === 1 && (
          <div className="space-y-4 my-auto py-6">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight lowercase leading-tight">
                ¿en qué te querés enfocar hoy?
              </h2>
              <p className="text-xs text-[var(--text-shell-muted)] lowercase mt-1.5">
                podés elegir uno o varios; adaptamos tus módulos de inicio.
              </p>
            </div>

            <div className="space-y-2.5">
              {FOCUS_OPTIONS.map((opt) => {
                const selected = focuses.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleFocus(opt.id)}
                    className={`w-full text-left p-4 rounded-[24px] border transition-all cursor-pointer flex items-center justify-between ${
                      selected
                        ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--paper-surface)] shadow-md'
                        : 'bg-[var(--paper-surface)]/8 text-[var(--text-shell)] border-[var(--border-shell)]'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold lowercase">{opt.title}</p>
                      <p className="text-xs opacity-70 lowercase mt-0.5">{opt.desc}</p>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs ${
                        selected
                          ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] border-[var(--ink-primary)]'
                          : 'border-current opacity-40'
                      }`}
                    >
                      {selected && '✓'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* PASO 2: DEPORTE Y DISCIPLINA (ADAPTATIVO) */}
        {step === 2 && (
          <div className="space-y-5 my-auto py-6">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight lowercase leading-tight">
                ¿hacés algún deporte o entrenamiento?
              </h2>
              <p className="text-xs text-[var(--text-shell-muted)] lowercase mt-1.5">
                si entrenás, te dejamos armada una rutina base editable para tu semana.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDoesSport(true)}
                className={`p-4 rounded-[24px] border text-left transition-all cursor-pointer ${
                  doesSport
                    ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--paper-surface)] font-semibold'
                    : 'bg-[var(--paper-surface)]/8 text-[var(--text-shell)] border-[var(--border-shell)]'
                }`}
              >
                <span className="text-lg block mb-1">▲</span>
                <span className="text-xs lowercase">sí, entreno</span>
              </button>

              <button
                type="button"
                onClick={() => setDoesSport(false)}
                className={`p-4 rounded-[24px] border text-left transition-all cursor-pointer ${
                  !doesSport
                    ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--paper-surface)] font-semibold'
                    : 'bg-[var(--paper-surface)]/8 text-[var(--text-shell)] border-[var(--border-shell)]'
                }`}
              >
                <span className="text-lg block mb-1">☾</span>
                <span className="text-xs lowercase">no por ahora</span>
              </button>
            </div>

            {/* Pregunta condicional si respondió que sí */}
            {doesSport && (
              <div className="bg-[var(--folder-surface)] text-[var(--ink-primary)] rounded-[26px] p-4 space-y-2.5">
                <p className="text-xs font-semibold lowercase">
                  elegí tu disciplina principal:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {SPORT_OPTIONS.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setSportType(sp.id)}
                      className={`py-2.5 px-3 rounded-full text-xs lowercase transition-all cursor-pointer ${
                        sportType === sp.id
                          ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] font-semibold'
                          : 'bg-[var(--paper-surface)] text-[var(--ink-primary)]'
                      }`}
                    >
                      {sp.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PASO 3: DATOS BIOMÉTRICOS (OPCIONAL) */}
        {step === 3 && (
          <div className="space-y-4 my-auto py-6">
            <div>
              <span className="text-[11px] bg-[var(--folder-surface)] text-[var(--ink-primary)] px-3 py-1 rounded-full lowercase font-medium">
                100% opcional
              </span>
              <h2 className="text-3xl font-semibold tracking-tight lowercase leading-tight mt-3">
                datos para calcular tu imc y calorías
              </h2>
              <p className="text-xs text-[var(--text-shell-muted)] lowercase mt-1.5">
                si preferís no cargarlos ahora, podés omitir este paso sin problema.
              </p>
            </div>

            <div className="bg-[var(--folder-surface)] text-[var(--ink-primary)] rounded-[28px] p-4 space-y-3">
              <div>
                <label className="text-[11px] text-[var(--ink-secondary)] lowercase block mb-1">
                  edad (años)
                </label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="ej: 22"
                  className="w-full bg-[var(--paper-surface)] rounded-2xl px-4 py-2.5 text-xs tabular-nums focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] text-[var(--ink-secondary)] lowercase block mb-1">
                    peso actual (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="ej: 62.5"
                    className="w-full bg-[var(--paper-surface)] rounded-2xl px-4 py-2.5 text-xs tabular-nums focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-[var(--ink-secondary)] lowercase block mb-1">
                    estatura (cm)
                  </label>
                  <input
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder="ej: 168"
                    className="w-full bg-[var(--paper-surface)] rounded-2xl px-4 py-2.5 text-xs tabular-nums focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PASO 4: PLAN LISTO + PRUEBA GRATUITA DE 7 DÍAS DE DOSSIER+ */}
        {step === 4 && (
          <div className="space-y-4 my-auto py-4">
            <div>
              <span className="text-[11px] bg-[var(--folder-surface)] text-[var(--ink-primary)] px-3 py-1 rounded-full lowercase font-medium">
                tu dossier está listo ✦
              </span>
              <h2 className="text-3xl font-semibold tracking-tight lowercase leading-tight mt-2.5">
                desbloqueá <span className="font-editorial italic">dossier+</span>
              </h2>
              <p className="text-xs text-[var(--text-shell-muted)] lowercase mt-1">
                armamos tu rutina base según tus respuestas. probá todos los extras sin cargo por 7 días.
              </p>
            </div>

            <div className="bg-[var(--folder-surface)] paper-texture text-[var(--ink-primary)] rounded-[30px] p-5 space-y-3.5 shadow-xl">
              <div className="flex items-baseline justify-between border-b border-black/10 pb-3">
                <div>
                  <p className="text-lg font-bold lowercase">
                    dossier<span className="font-editorial italic">+</span>
                  </p>
                  <p className="text-[11px] text-[var(--ink-secondary)] lowercase">
                    7 días gratis · cancelá cuando quieras
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <span className="text-lg font-bold">$0.00</span>
                  <span className="text-[10px] text-[var(--ink-secondary)] block lowercase">
                    hoy (luego $3.99/mes)
                  </span>
                </div>
              </div>

              <ul className="space-y-2 text-xs lowercase">
                <li className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[var(--ink-primary)] text-[var(--paper-surface)] flex items-center justify-center text-[10px]">
                    ✓
                  </span>
                  <span>experiencia limpia y 100% libre de anuncios</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[var(--ink-primary)] text-[var(--paper-surface)] flex items-center justify-center text-[10px]">
                    ✓
                  </span>
                  <span>todas las paletas de color y modos desbloqueados</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[var(--ink-primary)] text-[var(--paper-surface)] flex items-center justify-center text-[10px]">
                    ✓
                  </span>
                  <span>fotos ilimitadas de comidas y vision board</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[var(--ink-primary)] text-[var(--paper-surface)] flex items-center justify-center text-[10px]">
                    ✓
                  </span>
                  <span>exportación editorial semanal sin límites</span>
                </li>
              </ul>

              <button
                type="button"
                onClick={() => handleFinish(true)}
                className="w-full bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-semibold py-3.5 rounded-full lowercase hover:opacity-90 transition-opacity cursor-pointer"
              >
                empezar 7 días gratis →
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleFinish(false)}
              className="w-full text-center text-xs text-[var(--text-shell-muted)] hover:text-[var(--text-shell)] py-2 lowercase underline underline-offset-4 cursor-pointer"
            >
              omitir y continuar con la versión gratuita
            </button>
          </div>
        )}

        {/* Botón inferior de navegación (Pasos 1 a 3) */}
        {step < 4 && (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="w-full bg-[var(--paper-surface)] text-[var(--ink-primary)] text-xs font-semibold py-3.5 rounded-full lowercase shadow-md hover:opacity-95 cursor-pointer"
            >
              continuar →
            </button>

            {step === 3 && (
              <button
                type="button"
                onClick={() => setStep(4)}
                className="w-full text-center text-xs text-[var(--text-shell-muted)] hover:text-[var(--text-shell)] py-1.5 lowercase cursor-pointer"
              >
                omitir este paso
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}