export const themes = {
  Light: 'light',
  Dark: 'dark',
} as const;

export type Theme = (typeof themes)[keyof typeof themes];

export const themeStorageKey = 'theme';

// readTheme and applyTheme are inlined into index.html via toString(),
// so they must not reference anything outside their own bodies.
export function readTheme(storageKey: string): Theme {
  let storedValue: string | null = null;

  try {
    storedValue = localStorage.getItem(storageKey);
  } catch {
    // Storage throws when the browser blocks it: the default dark theme applies.
  }

  return storedValue === 'light' ? 'light' : 'dark';
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

export function createThemeScript() {
  return `(${applyTheme.toString()})((${readTheme.toString()})(${JSON.stringify(themeStorageKey)}));`;
}
