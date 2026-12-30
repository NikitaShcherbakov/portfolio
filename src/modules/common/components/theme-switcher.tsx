import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';

import { useTheme } from '../hooks/use-theme';
import { dockTileClassName } from '../utils/dock-panel';
import { focusRingClassName } from '../utils/focus-ring';
import { themes } from '../utils/theme';
import { MoonIcon, SunIcon } from './site-icons';

export function ThemeSwitcher() {
  const { t } = useTranslation();
  const { theme, changeTheme } = useTheme();
  const isDark = theme === themes.Dark;

  return (
    <button
      type="button"
      aria-label={t('theme.dark')}
      title={t('theme.dark')}
      aria-pressed={isDark}
      onClick={() => {
        changeTheme(isDark ? themes.Light : themes.Dark);
      }}
      className={cn(
        dockTileClassName,
        'size-11 rounded-[14px] text-site-fg',
        focusRingClassName
      )}
    >
      {isDark ? (
        <MoonIcon className="size-5" />
      ) : (
        <SunIcon className="size-5" />
      )}
    </button>
  );
}
