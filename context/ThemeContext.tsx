import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeColors, getThemeColors } from '@/constants/theme';

interface ThemeContextValue {
  isDark: boolean;
  colors: ThemeColors;
  setIsDark: (dark: boolean) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue>({
  isDark: false,
  colors: getThemeColors(false),
  setIsDark: async () => {},
});

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setDarkState] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('theme').then(val => {
      if (val === 'dark') setDarkState(true);
    });
  }, []);

  const setIsDark = useCallback(async (dark: boolean) => {
    setDarkState(dark);
    await AsyncStorage.setItem('theme', dark ? 'dark' : 'light');
  }, []);

  return (
    <ThemeContext.Provider value={{ isDark, colors: getThemeColors(isDark), setIsDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

// Convenience hook — returns just the resolved color set
export function useThemeColors(): ThemeColors {
  return useContext(ThemeContext).colors;
}
