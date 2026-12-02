import { useAuth } from '../../context/AuthContext';

export function PlusModal({ isOpen, onClose }) {
  const { isPlus, trialDaysLeft, startFreeTrial, cancelSubscription } = useAuth();

  if (!isOpen) return null;

  const handleActivate = () => {
    startFreeTrial();
    onClose();
  };

  const handleCancel = () => {
    cancelSubscription();
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[398px] bg-[var(--folder-surface)] paper-texture text-[var(--ink-primary)] rounded-[32px] p-5 shadow-2xl space-y-4 animate-in fade-in duration-200"
      >
        {/* Cabecera */}
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] bg-[var(--paper-surface)] px-3 py-1 rounded-full font-medium lowercase">
              {isPlus ? `activo · ${trialDaysLeft}d restantes` : '7 días gratis ✦'}
            </span>
            <h3 className="text-2xl font-bold lowercase mt-2.5 tracking-tight">
              dossier<span className="font-editorial italic font-normal">+</span>
            </h3>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--paper-surface)] flex items-center justify-center text-sm cursor-pointer hover:opacity-80"
          >
            ×
          </button>
        </div>

        {/* Lista de beneficios */}
        <div className="bg-[var(--paper-surface)] rounded-[24px] p-4 space-y-2.5 text-xs lowercase">
          <div className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full bg-[var(--ink-primary)] text-[var(--paper-surface)] flex items-center justify-center text-[10px] shrink-0">
              ✓
            </span>
            <span>cero anuncios en toda la aplicación</span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full bg-[var(--ink-primary)] text-[var(--paper-surface)] flex items-center justify-center text-[10px] shrink-0">
              ✓
            </span>
            <span>todas las paletas de color y modos desbloqueados</span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full bg-[var(--ink-primary)] text-[var(--paper-surface)] flex items-center justify-center text-[10px] shrink-0">
              ✓
            </span>
            <span>álbum ilimitado de comidas y vision board</span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full bg-[var(--ink-primary)] text-[var(--paper-surface)] flex items-center justify-center text-[10px] shrink-0">
              ✓
            </span>
            <span>sincronización multi-dispositivo prioritaria</span>
          </div>
        </div>

        {/* Acción principal según estado */}
        {!isPlus ? (
          <div className="space-y-2">
            <button
              onClick={handleActivate}
              className="w-full bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-semibold py-3.5 rounded-full lowercase hover:opacity-90 transition-opacity cursor-pointer"
            >
              activar prueba gratuita de 7 días
            </button>
            <p className="text-center text-[11px] text-[var(--ink-secondary)] lowercase">
              $0.00 hoy · luego $3.99/mes · cancelás gratis cuando quieras
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="bg-[var(--paper-surface)]/70 rounded-2xl p-3 text-center text-xs lowercase">
              tu prueba gratuita de <strong>dossier+</strong> está activa ({trialDaysLeft} días restantes).
            </div>
            <button
              onClick={handleCancel}
              className="w-full border border-[var(--ink-primary)]/30 text-[var(--ink-primary)] text-xs font-medium py-3 rounded-full lowercase hover:bg-black/5 cursor-pointer"
            >
              cancelar suscripción y volver a free
            </button>
          </div>
        )}
      </div>
    </div>
  );
}