import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { SectionHeading } from '@/modules/common';

import { useIsReaderLayout } from '../hooks/use-is-reader-layout';
import { lastLeaf } from '../utils/magazine-entries';
import { MagazineBook } from './magazine-book';
import { MagazineReader } from './magazine-reader';

export function Magazine() {
  const { t } = useTranslation();
  const isReaderLayout = useIsReaderLayout();
  const headingId = useId();

  if (lastLeaf === 0) return null;

  return (
    <section
      aria-labelledby={headingId}
      className="mag-wrap"
      tabIndex={-1}
      style={{ display: 'flex', flexDirection: 'column', gap: 22 }}
    >
      <SectionHeading id={headingId}>{t('magazine.title')}</SectionHeading>
      {isReaderLayout ? <MagazineReader /> : <MagazineBook />}
    </section>
  );
}
