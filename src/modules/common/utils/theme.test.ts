import { describe, expect, it, vi } from 'vitest';

import { readTheme } from './theme';

describe('readTheme', () => {
  it('returns a stored light or dark theme', () => {
    vi.stubGlobal('localStorage', { getItem: () => 'light' });

    expect(readTheme('theme')).toBe('light');
  });

  it('falls back to the dark theme for anything else', () => {
    vi.stubGlobal('localStorage', { getItem: () => 'system' });

    expect(readTheme('theme')).toBe('dark');
  });

  it('falls back to the dark theme when storage is blocked', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('SecurityError');
      },
    });

    expect(readTheme('theme')).toBe('dark');
  });
});
