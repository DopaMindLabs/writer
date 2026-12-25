import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { db } from '@/core/database/db';
import { BlockQuote } from '@dopamindlabs/writer-ui/block-quote';
import { TypographyH1, TypographyP } from '@dopamindlabs/writer-ui/typography';
import { PageNav } from '@/app/navigation/PageNav';
import { usePeerCatchUp } from '@/core/sync/coordination/peerCatchUpContext';
import { HomeDeviceSyncLink } from '@/app/navigation/HomeDeviceSyncLink';
import { ReleaseNoticeBanner } from '@/shared/components/ReleaseNoticeBanner';
import { useAutoTour } from '@/features/onboarding';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { HomeActions } from './Home/HomeActions';
import { HomeStatus } from './Home/HomeStatus';

export const HomeScreen = () => {
  const { t } = useTranslation(['screens', 'common']);
  const peerCatchUp = usePeerCatchUp();
  const [firstSpaceId, setFirstSpaceId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useAutoTour('welcome', { ready: loaded });

  useEffect(() => {
    const active = { current: true };
    const load = async (): Promise<void> => {
      const w = await db.spaces.orderBy('updatedAt').reverse().first();
      if (!active.current) return;
      if (w) setFirstSpaceId(w.id);
      setLoaded(true);
    };
    void load();
    return () => {
      active.current = false;
    };
  }, []);

  const isEmpty = loaded && !firstSpaceId;

  return (
    <div className="flex h-full w-full flex-col overflow-auto bg-paper text-ink">
      <PageNav showBack={false} actions={peerCatchUp && <HomeDeviceSyncLink />} />
      <div
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-5 py-10 md:px-12 md:py-16"
      >
        <ReleaseNoticeBanner />
        <Eyebrow className="mb-2">{t('home.subtitle')}</Eyebrow>
        <TypographyH1>
          {t('home.titleMain')}{' '}
          <span className="italic font-light text-ink-2">{t('home.titleAccent')}</span>
        </TypographyH1>
        <TypographyP variant="tagline" className="mt-4">
          {isEmpty ? t('home.emptyTagline') : t('home.tagline')}
        </TypographyP>

        <BlockQuote cite={<>&mdash; Arsi &ldquo;Hakita&rdquo; Patala</>}>
          <p>
            &lsquo;Culture shouldn&rsquo;t exist only for those who can afford
            it&rsquo;
          </p>
        </BlockQuote>

        {loaded && (
          <HomeActions firstSpaceId={firstSpaceId} isEmpty={isEmpty} />
        )}

        <HomeStatus />
      </div>
    </div>
  );
};
