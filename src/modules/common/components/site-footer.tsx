import type { ComponentType } from 'react';
import { useTranslation } from 'react-i18next';

import { contacts } from '@/content/contacts';
import { cn } from '@/lib/utils';

import {
  dockPanelClassName,
  dockShellClassName,
  dockTileClassName,
} from '../utils/dock-panel';
import { focusRingClassName } from '../utils/focus-ring';
import { type ContactId, getContactLinks } from '../utils/get-contact-links';
import {
  EmailIcon,
  GithubIcon,
  type IconProps,
  LinkedinIcon,
  PhoneIcon,
  TelegramIcon,
} from './site-icons';

const contactLinks = getContactLinks(contacts);
const currentYear = new Date().getFullYear();

const contactIcons: Record<ContactId, ComponentType<IconProps>> = {
  email: EmailIcon,
  phone: PhoneIcon,
  telegram: TelegramIcon,
  linkedin: LinkedinIcon,
  github: GithubIcon,
};

export function SiteFooter() {
  const { t } = useTranslation();

  return (
    <footer className={cn(dockShellClassName, 'pb-6 phone:pb-4')}>
      <div
        className={cn(
          dockPanelClassName,
          'flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-3.5 pr-3.5 pl-6 text-[13px] phone:p-3.5'
        )}
      >
        <div className="flex flex-col gap-0.5">
          <p className="font-bold">
            © {currentYear} {t('site.name')}
          </p>
          <p className="text-site-muted">{t('footer.note')}</p>
        </div>
        <nav aria-label={t('footer.contacts')}>
          <ul className="flex flex-wrap gap-1">
            {contactLinks.map((link) => {
              const Icon = contactIcons[link.id];

              return (
                <li key={link.id}>
                  <a
                    href={link.href}
                    target={link.isExternal ? '_blank' : undefined}
                    rel={link.isExternal ? 'noopener noreferrer' : undefined}
                    className={cn(
                      'group inline-flex min-h-11 items-center gap-2 rounded-[14px] pr-3 pl-1.5 font-semibold transition-[translate,background-color] duration-250 ease-spring hover:bg-dock-tile motion-safe:hover:-translate-y-1',
                      focusRingClassName
                    )}
                  >
                    <span
                      className={cn(
                        dockTileClassName,
                        'size-8 rounded-[10px] group-hover:bg-accent group-hover:text-white'
                      )}
                    >
                      <Icon className="size-[18px]" />
                    </span>
                    {t(`footer.${link.id}`)}
                    {link.isExternal && (
                      <>
                        {' '}
                        <span className="sr-only">{t('footer.newTab')}</span>
                      </>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
