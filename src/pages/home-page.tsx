import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import {
  FeatureBoundary,
  PageContainer,
  PageTitle,
  SectionHeading,
} from '@/modules/common';
import { DeckMagazineUnit, Magazine } from '@/modules/magazine';
import { StereoDeck } from '@/modules/player';

export function HomePage() {
  const { t } = useTranslation();
  const musicHeadingId = useId();

  return (
    <>
      <PageTitle />
      <h1 className="sr-only">{t('site.name')}</h1>
      <div className="overflow-x-clip">
        <PageContainer className="flex flex-col gap-12">
          <FeatureBoundary>
            <Magazine />
          </FeatureBoundary>
          <section
            aria-labelledby={musicHeadingId}
            className="flex flex-col gap-[22px]"
          >
            <SectionHeading id={musicHeadingId}>
              {t('pages.home.music')}
            </SectionHeading>
            {/* A block wrapper: as a flex item, the deck's `margin: 0 auto` would shrink it to its content. */}
            <div>
              <FeatureBoundary>
                <StereoDeck discControls={<DeckMagazineUnit />} />
              </FeatureBoundary>
            </div>
          </section>
        </PageContainer>
      </div>
    </>
  );
}
