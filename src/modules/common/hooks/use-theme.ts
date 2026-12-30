import { useCallback, useEffect, useState } from 'react';

import { writeStoredValue } from '@/utils/storage';

import {
  applyTheme,
  readTheme,
  type Theme,
  themeStorageKey,
} from '../utils/theme';

export function useTheme() {
  const [theme, setTheme] = useState(() => readTheme(themeStorageKey));

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === themeStorageKey || event.key === null) {
        setTheme(readTheme(themeStorageKey));
      }
    };

    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const changeTheme = useCallback((nextTheme: Theme) => {
    setTheme(nextTheme);
    writeStoredValue(themeStorageKey, nextTheme);
  }, []);

  return { theme, changeTheme };
}
