import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { THEMES } from '../config/themes';
import { storageService } from '../services/storageService';

const ThemeContext = createContext();

const DEFAULT_CUSTOM_COLORS = {
  bg: '#0c0c0e',
  folder: '#d8c7de',
  ink: '#141414',
};

function isLightHex(hex) {
  const clean = (hex || '#000000').replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6;
}

function buildCustomTheme(colors) {
  const lightBg = isLightHex(colors.bg);
  const lightInk = isLightHex(colors.ink);

  return {
    id: 'custom',
    name: 'custom studio',
    isPremium: true,
    swatches: [colors.bg, colors.folder, colors.ink],
    colors: {
      '--bg-canvas': colors.bg,
      '--bg-shell': colors.bg,
      '--folder-surface': colors.folder,
      '--paper-surface': lightInk ? '#18181b' : '#ffffff',
      '--paper-muted': lightInk ? '#27272a' : '#f4f4f5',
      '--ink-primary': colors.ink,
      '--ink-secondary': lightInk ? '#a1a1aa' : '#6e6c6d',
      '--text-shell': lightBg ? '#111111' : '#ffffff',
      '--text-shell-muted': lightBg ? '#6e6c6d' : '#9ca3af',
      '--accent-primary': colors.ink,
      '--border-shell': lightBg ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.14)',
    },
  };
}

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(() =>
    storageService.get('dossier_active_theme', 'monoDark')
  );

  const [customColors, setCustomColors] = useState(() =>
    storageService.get('dossier_custom_theme', DEFAULT_CUSTOM_COLORS)
  );

  const customTheme = useMemo(
    () => buildCustomTheme(customColors),
    [customColors]
  );

  const currentTheme = useMemo(() => {
    if (themeId === 'custom') return customTheme;
    return THEMES[themeId] || THEMES.monoDark;
  }, [themeId, customTheme]);

  useEffect(() => {
    storageService.set('dossier_active_theme', themeId);
    const root = document.documentElement;
    Object.entries(currentTheme.colors).forEach(([cssVar, value]) => {
      root.style.setProperty(cssVar, value);
    });
  }, [themeId, currentTheme]);

  const saveCustomTheme = (newColors) => {
    setCustomColors(newColors);
    storageService.set('dossier_custom_theme', newColors);
    setThemeId('custom');
  };

  const isLightMode = useMemo(() => {
    if (themeId === 'custom') return isLightHex(customColors.bg);
    return themeId === 'monoLight' || themeId === 'petalEspresso';
  }, [themeId, customColors]);

  const toggleQuickTheme = () => {
    setThemeId((prev) =>
      prev === 'monoLight' || prev === 'petalEspresso' ? 'monoDark' : 'monoLight'
    );
  };

  return (
    <ThemeContext.Provider
      value={{
        themeId,
        setThemeId,
        currentTheme,
        themes: THEMES,
        customColors,
        saveCustomTheme,
        isLightMode,
        toggleQuickTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}