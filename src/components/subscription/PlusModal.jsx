import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export function PlusModal({ isOpen, onClose }) {
  const auth = useAuth();
  const { isPlus, trialDaysLeft } = auth;
  const { lang } = useLanguage();

  if (!isOpen) return null;

  const benefits =
    lang === 'es'
      ? [
          'sin banners ni anuncios en toda la app',
          'fotos ilimitadas en diario de comidas y vision board',
          'paletas exclusivas + creador de paleta personalizada',
          'colores personalizados para los íconos de tus hábitos',
        ]
      : [
          'no ads or banners anywhere in the app',
          'unlimited photos in food diary & vision board',
          'exclusive palettes + custom theme builder',
          'custom colors for your habit icons',
        ];

  const handleActivate = () => {
    if (auth.startPlusTrial) auth.startPlusTrial();
    else if (auth.activatePlus) auth.activatePlus();
    else if (auth.upgradeToPlus) auth.upgradeToPlus();
    onClose?.();
  };

  const handleCancel = () => {
    if (auth.cancelPlus) auth.cancelPlus();
    else if (auth.downgradeToFree) auth.downgradeToFree();
    onClose?.();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[398px] bg-[var(--folder-surface)] paper-texture text-[var(--ink-primary)] rounded-[32px] p-5 shadow-2xl space-y-4"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[11px] font-semibold text-[var(--ink-secondary)] lowercase">
              {lang === 'es' ? 'membresía' : 'membership'}
            </span>
            <h3 className="text-2xl font-bold tracking-tight lowercase">
              dossier<span className="font-editorial italic font-normal">+</span> ✦
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--paper-surface)] flex items-center justify-center text-sm cursor-pointer"
          >
            ×
          </button>
        </div>

        <div className="bg-[var(--paper-surface)] rounded-[24px] p-4 space-y-3 shadow-xs">
          <div className="flex items-baseline justify-between border-b border-black/8 pb-2.5">
            <span className="text-xs font-bold lowercase">
              {lang === 'es' ? '7 días gratis' : '7 days free'}
            </span>
            <span className="text-[11px] text-[var(--ink-secondary)] tabular-nums lowercase">
              {lang === 'es' ? 'luego $2.99 / mes' : 'then $2.99 / mo'}
            </span>
          </div>

          <ul className="space-y-2">
            {benefits.map((item, idx) => (
              <li key={idx} className="flex items-center gap-2 text-xs lowercase">
                <span className="w-4 h-4 rounded-full bg-[var(--ink-primary)] text-[var(--paper-surface)] flex items-center justify-center text-[9px] shrink-0">
                  ✓
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {isPlus ? (
          <div className="space-y-2">
            <div className="bg-[var(--paper-surface)] rounded-2xl py-2.5 px-4 text-center text-xs font-semibold lowercase">
              {lang === 'es'
                ? `dossier+ activo · quedan ${trialDaysLeft} días de prueba`
                : `dossier+ active · ${trialDaysLeft} trial days left`}
            </div>
            <button
              type="button"
              onClick={handleCancel}
              className="w-full text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] py-1.5 lowercase cursor-pointer"
            >
              {lang === 'es' ? 'volver al plan gratuito' : 'switch back to free plan'}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleActivate}
            className="w-full bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-semibold py-3 rounded-full lowercase cursor-pointer hover:opacity-90 transition-opacity"
          >
            {lang === 'es' ? 'activar 7 días de prueba gratis ✦' : 'start 7-day free trial ✦'}
          </button>
        )}
      </div>
    </div>
  );
}