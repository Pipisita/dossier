import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export function AuthScreen() {
  const { loginWithEmail, loginWithGoogle } = useAuth();
  const [isRegister, setIsRegister] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    loginWithEmail({ email, name });
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] flex justify-center">
      <main className="w-full max-w-[430px] min-h-screen bg-[var(--bg-shell)] sm:rounded-[44px] sm:my-4 sm:min-h-[840px] sm:border sm:border-[var(--border-shell)] px-6 py-10 flex flex-col justify-between text-[var(--text-shell)]">
        {/* Encabezado editorial */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <span className="text-xs px-3 py-1 rounded-full bg-[var(--folder-surface)] text-[var(--ink-primary)] font-medium lowercase">
              personal archive · 2026
            </span>
            <span className="font-mono-tech text-xs text-[var(--text-shell-muted)]">
              („• ֊ •„)♡
            </span>
          </div>

          <h1 className="text-5xl font-semibold tracking-[-0.03em] lowercase leading-none">
            dossier<span className="font-editorial italic font-normal">.</span>
          </h1>
          <p className="text-sm text-[var(--text-shell-muted)] lowercase mt-3 leading-relaxed">
            tus hábitos de 24h, entrenamiento, comidas y metas sincronizados en todos tus dispositivos.
          </p>
        </div>

        {/* Tarjeta de inicio de sesión */}
        <div className="bg-[var(--folder-surface)] paper-texture text-[var(--ink-primary)] rounded-[32px] p-5 shadow-xl space-y-4">
          {/* Switch Login / Registro */}
          <div className="grid grid-cols-2 bg-black/8 p-1 rounded-full text-xs">
            <button
              type="button"
              onClick={() => setIsRegister(true)}
              className={`py-2 rounded-full lowercase font-medium transition-all cursor-pointer ${
                isRegister
                  ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-xs'
                  : 'text-[var(--ink-secondary)]'
              }`}
            >
              crear cuenta
            </button>
            <button
              type="button"
              onClick={() => setIsRegister(false)}
              className={`py-2 rounded-full lowercase font-medium transition-all cursor-pointer ${
                !isRegister
                  ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-xs'
                  : 'text-[var(--ink-secondary)]'
              }`}
            >
              iniciar sesión
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {isRegister && (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="tu nombre o apodo..."
                className="w-full bg-[var(--paper-surface)] rounded-2xl px-4 py-3 text-xs lowercase focus:outline-none"
              />
            )}

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu email..."
              className="w-full bg-[var(--paper-surface)] rounded-2xl px-4 py-3 text-xs lowercase focus:outline-none"
            />

            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="contraseña..."
              className="w-full bg-[var(--paper-surface)] rounded-2xl px-4 py-3 text-xs focus:outline-none"
            />

            <button
              type="submit"
              className="w-full bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-semibold py-3.5 rounded-full lowercase tracking-tight hover:opacity-90 transition-opacity cursor-pointer"
            >
              {isRegister ? 'continuar y armar mi dossier →' : 'entrar a mi cuenta →'}
            </button>
          </form>

          <div className="flex items-center gap-3 text-[11px] text-[var(--ink-secondary)]">
            <div className="flex-1 h-px bg-black/15" />
            <span>o</span>
            <div className="flex-1 h-px bg-black/15" />
          </div>

          <button
            type="button"
            onClick={loginWithGoogle}
            className="w-full bg-[var(--paper-surface)] text-[var(--ink-primary)] text-xs font-medium py-3 rounded-full lowercase flex items-center justify-center gap-2 shadow-xs hover:opacity-90 cursor-pointer"
          >
            <span className="font-bold">G</span>
            <span>continuar con google</span>
          </button>
        </div>

        <p className="text-center text-[11px] text-[var(--text-shell-muted)] lowercase">
          perfil individual · acceso multi-dispositivo
        </p>
      </main>
    </div>
  );
}