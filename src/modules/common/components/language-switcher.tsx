import { useTranslation } from 'react-i18next';

import { languageNames, languages } from '@/i18n';
import { cn } from '@/lib/utils';

import { useLanguage } from '../hooks/use-language';
import { focusRingClassName } from '../utils/focus-ring';

export function LanguageSwitcher() {
  const { t } = useTranslation();
  const { language, changeLanguage } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t('language.label')}
      className="flex rounded-2xl bg-dock-tile p-0.5"
    >
      {languages.map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-pressed={language === option}
          onClick={() => void changeLanguage(option)}
          className={cn(
            'grid h-11 min-w-11 place-items-center rounded-xl px-1 text-xs font-bold text-site-muted transition-colors duration-200 hover:text-site-fg aria-pressed:bg-dock aria-pressed:text-accent-text aria-pressed:shadow-sm',
            focusRingClassName
          )}
        >
          {option.toUpperCase()}
          <span className="sr-only"> {languageNames[option]}</span>
        </button>
      ))}
    </div>
  );
}
