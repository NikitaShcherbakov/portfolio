import type { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router';

import { cn } from '@/lib/utils';
import { routes } from '@/router/routes';

import {
  dockPanelClassName,
  dockShellClassName,
  dockTileClassName,
} from '../utils/dock-panel';
import { focusRingClassName } from '../utils/focus-ring';
import { LanguageSwitcher } from './language-switcher';
import { CvIcon, GamesIcon, HomeIcon } from './site-icons';
import { ThemeSwitcher } from './theme-switcher';

const tabs = [
  { path: routes.Home, labelKey: 'nav.home', Icon: HomeIcon },
  { path: routes.Cv, labelKey: 'nav.cv', Icon: CvIcon },
  { path: routes.Games, labelKey: 'nav.games', Icon: GamesIcon },
] as const;

function handleTabClick(event: MouseEvent<HTMLAnchorElement>) {
  const isRepeatedClick = event.detail > 1;

  if (isRepeatedClick) {
    event.preventDefault();
  }
}

export function SiteHeader() {
  const { t } = useTranslation();

  return (
    <header className={cn(dockShellClassName, 'pt-[18px] phone:pt-2.5')}>
      <div
        className={cn(
          dockPanelClassName,
          'flex items-center gap-6 py-1.5 pr-1.5 pl-2.5 phone:flex-wrap phone:gap-x-2 phone:gap-y-1.5'
        )}
      >
        <Link
          to={routes.Home}
          className={cn(
            'mr-auto flex min-h-11 items-center gap-2.5 rounded-[14px]',
            focusRingClassName
          )}
        >
          <span
            aria-hidden="true"
            className="grid size-11 place-items-center rounded-[14px] bg-site-fg text-sm font-extrabold text-site"
          >
            {t('site.initials')}
          </span>
          <span className="font-bold max-md:sr-only">{t('site.name')}</span>
        </Link>
        <nav
          aria-label={t('nav.label')}
          className="phone:order-last phone:w-full"
        >
          <ul className="flex gap-1">
            {tabs.map(({ path, labelKey, Icon }) => (
              <li key={path} className="phone:flex-1">
                <NavLink
                  to={path}
                  end={path === routes.Home}
                  className={cn(
                    'group relative flex min-w-[76px] flex-col items-center gap-0.5 rounded-2xl px-2.5 py-1.5 text-xs font-semibold text-site-muted transition-colors duration-200 after:absolute after:-bottom-px after:hidden after:size-1 after:rounded-full after:bg-site-fg hover:text-site-fg aria-[current=page]:text-site-fg aria-[current=page]:after:block phone:min-w-0',
                    focusRingClassName
                  )}
                  onClick={handleTabClick}
                >
                  <span
                    className={cn(
                      dockTileClassName,
                      'size-[30px] rounded-[9px] text-site-fg group-aria-[current=page]:bg-accent group-aria-[current=page]:text-white'
                    )}
                  >
                    <Icon className="size-[18px]" />
                  </span>
                  {t(labelKey)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          <ThemeSwitcher />
        </div>
      </div>
    </header>
  );
}
