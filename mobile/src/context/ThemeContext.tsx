import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';

type ThemeMode = 'dark' | 'light';

interface Palette {
  bg: string;
  card: string;
  cardMuted: string;
  border: string;
  text: string;
  textMuted: string;
  accent: string;
  accentText: string;
}

const DARK: Palette = {
  bg: '#09090B',
  card: '#18181B',
  cardMuted: '#111114',
  border: 'rgba(255,255,255,0.1)',
  text: '#FAFAFA',
  textMuted: '#A1A1AA',
  accent: '#10B981',
  accentText: '#09090B',
};

const LIGHT: Palette = {
  bg: '#FAFAFA',
  card: '#FFFFFF',
  cardMuted: '#F4F4F5',
  border: '#E4E4E7',
  text: '#09090B',
  textMuted: '#71717A',
  accent: '#059669',
  accentText: '#FFFFFF',
};

interface ThemeContextValue {
  mode: ThemeMode;
  colors: Palette;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);
const KEY = 'sporthub_mobile_theme';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('dark');

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((saved) => {
      if (saved === 'light' || saved === 'dark') setMode(saved);
    });
  }, []);

  const toggleTheme = () => {
    setMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      void AsyncStorage.setItem(KEY, next);
      return next;
    });
  };

  return (
    <ThemeContext.Provider
      value={{ mode, colors: mode === 'dark' ? DARK : LIGHT, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme debe usarse dentro de ThemeProvider');
  return ctx;
}
