import { Appearance } from 'react-native';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeStore {
  mode: ThemeMode;
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set, get) => ({
      mode: 'system',
      isDark: Appearance.getColorScheme() === 'dark',
      
      setMode: (mode: ThemeMode) => {
        if (mode === 'system') {
          const systemScheme = Appearance.getColorScheme();
          set({ mode, isDark: systemScheme === 'dark' });
        } else {
          set({ mode, isDark: mode === 'dark' });
        }
      },
      
      toggleTheme: () => {
        const currentMode = get().mode;
        if (currentMode === 'system') {
          // If in system mode, switch to opposite of current system theme
          const newMode = get().isDark ? 'light' : 'dark';
          set({ mode: newMode, isDark: newMode === 'dark' });
        } else {
          // Toggle between light and dark
          const newMode = currentMode === 'light' ? 'dark' : 'light';
          set({ mode: newMode, isDark: newMode === 'dark' });
        }
      },
    }),
    {
      name: 'theme-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// Listen to system theme changes
Appearance.addChangeListener(({ colorScheme }) => {
  const store = useThemeStore.getState();
  if (store.mode === 'system') {
    useThemeStore.setState({ isDark: colorScheme === 'dark' });
  }
});
