import { useLanguage } from '../../context/LanguageContext';

export function BottomNav({ activeTab, onChangeTab, onOpenQuickAction }) {
  const { t } = useLanguage();

  const leftItems = [
    { id: 'today', label: t('navToday'), icon: '⌂' },
    { id: 'fitness', label: t('navBody'), icon: '♡' },
  ];

  const rightItems = [
    { id: 'mind', label: t('navMind'), icon: '☾' },
    { id: 'themes', label: t('navConfig'), icon: '⚙' },
  ];

  return (
    <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[398px] z-40">
      <div className="bg-[var(--paper-surface)] text-[var(--ink-primary)] rounded-[32px] px-4 py-2 shadow-[0_14px_40px_rgba(0,0,0,0.35)] border border-black/8 flex items-center justify-between">
        {leftItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all cursor-pointer ${
                isActive ? 'opacity-100 scale-105' : 'opacity-45 hover:opacity-80'
              }`}
            >
              <span className="text-sm leading-none mb-1">{item.icon}</span>
              <span className="text-[11px] font-semibold lowercase">
                {item.label}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenQuickAction}
          title={t('quickRegisterTitle')}
          className="w-12 h-12 -mt-4 rounded-full bg-[var(--ink-primary)] text-[var(--paper-surface)] flex items-center justify-center text-base shadow-lg hover:scale-105 transition-transform cursor-pointer"
        >
          ✦
        </button>

        {rightItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all cursor-pointer ${
                isActive ? 'opacity-100 scale-105' : 'opacity-45 hover:opacity-80'
              }`}
            >
              <span className="text-sm leading-none mb-1">{item.icon}</span>
              <span className="text-[11px] font-semibold lowercase">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}