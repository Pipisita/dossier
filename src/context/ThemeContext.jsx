import { createContext, useContext, useState, useEffect } from 'react';
import { THEMES } from '../config/themes';
import { storageService } from '../services/storageService';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(() => {
    const saved = storageService.get('dossier_theme', 'monoDark');
    return THEMES[saved] ? saved : 'monoDark';
  });

  const currentTheme = THEMES[themeId] || THEMES.monoDark;

  useEffect(() => {
    const root = document.documentElement;
    Object.entries(currentTheme.colors).forEach(([property, value]) => {
      root.style.setProperty(property, value);
    });
    storageService.set('dossier_theme', themeId);
  }, [themeId, currentTheme]);

  const toggleMonoMode = () => {
    setThemeId((prev) => (prev === 'monoDark' ? 'monoLight' : 'monoDark'));
  };

  return (
    <ThemeContext.Provider
      value={{ themeId, setThemeId, currentTheme, themes: THEMES, toggleMonoMode }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}