import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { createTheme } from '@mui/material/styles';

const ThemeContext = createContext();

const STORAGE_KEY = 'portal_theme_mode';

export function getMuiTheme(mode) {
  const isDark = mode === 'dark';
  return createTheme({
    palette: {
      mode: isDark ? 'dark' : 'light',
      primary: {
        main: isDark ? '#9bcbc5' : '#286b68',
        light: isDark ? '#1f3634' : '#ebf4f3',
        dark: isDark ? '#b5ddd8' : '#1f5350',
        contrastText: '#ffffff',
      },
      secondary: {
        main: '#9bcbc5',
        light: '#ebf4f3',
        dark: '#286b68',
      },
      background: {
        default: isDark ? '#172423' : '#f2f5f3',
        paper: isDark ? '#203332' : '#ffffff',
      },
      text: {
        primary: isDark ? '#f2f5f3' : '#263b3a',
        secondary: isDark ? '#9ba8a4' : '#445650',
      },
      divider: isDark ? 'rgba(155, 203, 197, 0.15)' : '#e2e8e5',
    },
    typography: {
      htmlFontSize: 16,
      fontFamily: '"Plus Jakarta Sans", "Roboto", "Helvetica", "Arial", sans-serif',
      h1: { fontSize: 'var(--font-size-4xl, 2.25rem)', fontWeight: 800, color: isDark ? '#f2f5f3' : '#263b3a' },
      h2: { fontSize: 'var(--font-size-3xl, 1.75rem)', fontWeight: 700, color: isDark ? '#f2f5f3' : '#263b3a' },
      h3: { fontSize: 'var(--font-size-2xl, 1.5rem)', fontWeight: 700, color: isDark ? '#f2f5f3' : '#263b3a' },
      h4: { fontSize: 'var(--font-size-xl, 1.25rem)', fontWeight: 600, color: isDark ? '#f2f5f3' : '#263b3a' },
      h5: { fontSize: 'var(--font-size-lg, 1.125rem)', fontWeight: 600, color: isDark ? '#f2f5f3' : '#263b3a' },
      h6: { fontSize: 'var(--font-size-base, 1rem)', fontWeight: 600, color: isDark ? '#f2f5f3' : '#263b3a' },
      subtitle1: { fontSize: 'var(--font-size-base, 1rem)', color: isDark ? '#d4ddd9' : '#445650' },
      subtitle2: { fontSize: 'var(--font-size-sm, 0.875rem)', color: isDark ? '#9ba8a4' : '#66736f' },
      body1: { fontSize: 'var(--font-size-base, 1rem)', color: isDark ? '#d4ddd9' : '#445650' },
      body2: { fontSize: 'var(--font-size-sm, 0.875rem)', color: isDark ? '#9ba8a4' : '#66736f' },
      caption: { fontSize: 'var(--font-size-xs, 0.75rem)', color: isDark ? '#9ba8a4' : '#66736f' },
      button: { fontSize: 'var(--font-size-sm, 0.875rem)', textTransform: 'none', fontWeight: 600 },
    },
    shape: {
      borderRadius: 14,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: {
            fontSize: '100%',
          },
          body: {
            backgroundColor: isDark ? '#172423' : '#f2f5f3',
            color: isDark ? '#f2f5f3' : '#445650',
            transition: 'background-color 0.25s ease, color 0.25s ease',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: '10px',
            boxShadow: 'none',
            '&:hover': {
              boxShadow: isDark ? '0 4px 14px rgba(155, 203, 197, 0.25)' : '0 4px 14px rgba(40, 107, 104, 0.25)',
            },
          },
        },
      },
    },
  });
}

export function ThemeProviderWrapper({ children }) {
  const [mode, setMode] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'light'; // Default to light mode for first-time visitors
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // ignore
    }
    document.documentElement.setAttribute('data-theme', mode);
    document.body.setAttribute('data-theme', mode);
  }, [mode]);

  const toggleTheme = () => {
    setMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const muiTheme = useMemo(() => getMuiTheme(mode), [mode]);

  const contextValue = useMemo(
    () => ({
      mode,
      setMode,
      toggleTheme,
      isDark: mode === 'dark',
      muiTheme,
    }),
    [mode, muiTheme]
  );

  return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within a ThemeProviderWrapper');
  }
  return context;
}

export default ThemeContext;
