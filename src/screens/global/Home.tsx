import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { db } from '@/db/db';
import { BlockQuote } from '@/components/ui/block-quote';
import { Link } from '@/components/ui/Link';
import { TypographyH1, TypographyP } from '@/components/ui/typography';
import { PageNav } from '@/components/chrome/PageNav';
import { usePeerCatchUp } from '@/lib/writerSyncIntegration/peerCatchUpContext';
import { HomeDeviceSyncLink } from '@/components/chrome/HomeDeviceSyncLink';
import { ReleaseNoticeBanner } from '@/components/chrome/ReleaseNoticeBanner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { routes } from '@/lib/routes';
import { APP_VERSION_LABEL } from '@/lib/version';
import { cn } from '@/lib/utils';
import { useSyncFolder } from '@/hooks/useSyncFolder';
import { useIsPhone } from '@/hooks/useIsPhone';
import { useAutoTour } from '@/tours';
import { PhoneHome } from './PhoneHome';
import { Eyebrow } from '@/components/ui/Eyebrow';

export const HomeScreen = () => {
  const { t } = useTranslation(['screens', 'common']);
  const peerCatchUp = usePeerCatchUp();
  const isPhone = useIsPhone();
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
  if (isPhone) return <PhoneHome loaded={loaded} status={<HomeStatus />} />;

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

        <BlockQuote cite={<>&mdash; ARSI &ldquo;HAKITA&rdquo; PATALA</>}>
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

const HomeActions = ({
  firstSpaceId,
  isEmpty,
}: {
  firstSpaceId: string | null;
  isEmpty: boolean;
}) => {
  const { t } = useTranslation(['screens', 'common']);
  return (
    <div className="mt-12 border-y border-rule">
      {firstSpaceId && (
        <Link
          to={routes.spaceWrite(firstSpaceId)}
          data-tour="tour-continue-writing"
          className="flex items-baseline justify-between border-b border-rule px-2 py-5 transition-colors hover:bg-paper-2"
        >
          <span className="font-serif text-[18px] text-ink md:text-[22px]">
            {t('home.continueWriting')}
          </span>
          <span className="font-mono text-[11px] tracking-wider text-ink-3">
            →
          </span>
        </Link>
      )}
      <Link
        to={routes.templates()}
        data-testid="home-start-new-space"
        data-tour="tour-start-space"
        className="flex items-baseline justify-between px-2 py-5 transition-colors hover:bg-paper-2"
      >
        <span
          className={
            isEmpty
              ? 'font-serif text-[20px] italic text-ink md:text-[26px]'
              : 'font-serif text-[18px] italic text-ink md:text-[22px]'
          }
        >
          {t('home.startNewSpace')}
        </span>
        <span className="font-mono text-[11px] tracking-wider text-ink-3">
          →
        </span>
      </Link>
    </div>
  );
};

const HomeStatus = () => {
  const { t } = useTranslation(['screens', 'common']);
  return (
    <div className="mt-10 flex flex-wrap items-center justify-end gap-1.5 max-md:mt-6 max-md:justify-start max-md:text-[13px]">
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            tabIndex={0}
            data-testid="home-version-chip"
            className="cursor-help rounded-sm border border-info bg-info-bg px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-info max-md:font-sans max-md:text-[13px] max-md:tracking-normal"
          >
            {APP_VERSION_LABEL}
          </span>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-[220px]">
          <div className="font-medium">{t('home.warningTitle')}</div>
          <div className="mt-0.5 text-[11px] opacity-80">
            {t('home.versionLine', { version: APP_VERSION_LABEL })}
          </div>
        </TooltipContent>
      </Tooltip>
      <SyncStatusChip />
    </div>
  );
};

/**
 * Data-safety chip beside the version chip: warns while no sync folder is
 * connected, flips to a success state once folder sync is on. Separate from
 * the version chip so the by-design alpha tag isn't conflated with the
 * fixable backups warning.
 */
const SyncStatusChip = () => {
  const { t } = useTranslation('screens');
  const { folderName } = useSyncFolder();
  const enabled = folderName !== null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          tabIndex={0}
          data-testid="home-sync-chip"
          className={cn(
            'cursor-help rounded-sm border px-1.5 py-0.5 font-mono text-[10px] tracking-wider max-md:font-sans max-md:text-[13px] max-md:tracking-normal',
            enabled
              ? 'border-success bg-success-bg text-success'
              : 'border-warning bg-warning-bg text-warning',
          )}
        >
          {enabled ? t('home.syncOnChip') : t('home.syncOffChip')}
        </span>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-[220px]">
        <div className="font-medium">
          {enabled ? t('home.syncOnTitle') : t('home.warningTitle')}
        </div>
        <div className="mt-0.5 text-[11px] opacity-80">
          {enabled
            ? t('home.syncOnBody', { folder: folderName })
            : t('home.warningBody')}
        </div>
      </TooltipContent>
    </Tooltip>
  );
};
