import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ReleaseNoticeBanner } from '@/components/chrome/ReleaseNoticeBanner';
import { formatRevisionAge } from '@/components/chrome/revisionDisplay';
import { ChevronRight, Plus } from '@/components/libs/icons';
import { Link } from '@/components/ui/Link';
import { sheetRow } from '@/components/ui/SheetRow.recipe';
import type { Doc, Space } from '@/db/schema';
import { useHomeLibrary } from '@/hooks/useHomeLibrary';
import { useSpaces } from '@/hooks/useSpaces';
import { usePeerCatchUp } from '@/lib/writerSyncIntegration/peerCatchUpContext';
import { routes } from '@/lib/routes';

interface PhoneHomeProps {
  loaded: boolean;
  status: ReactNode;
}

/** Home on a phone: one tap back to where writing stopped, then the spaces. */
export const PhoneHome = ({ loaded, status }: PhoneHomeProps) => {
  const { t } = useTranslation('screens');
  const spaces = useSpaces();
  const { latest, counts } = useHomeLibrary();
  const recent = [...spaces].sort((a, b) => b.updatedAt - a.updatedAt);
  const space = recent.find((s) => s.id === latest?.spaceId) ?? recent.at(0);
  return (
    <div className="flex h-full w-full flex-col overflow-auto bg-paper pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] text-ink">
      <div id="main-content" tabIndex={-1} className="flex-1 px-6 pb-6 pt-12">
        <ReleaseNoticeBanner />
        <h1 className="font-serif text-[40px] leading-tight">
          {t('home.titleMain')} <span className="font-light italic text-ink-2">{t('home.titleAccent')}</span>
        </h1>
        <p className="mt-2 text-pretty font-serif text-[18px] italic text-ink-3">
          {t(loaded && !space ? 'home.emptyTagline' : 'home.tagline')}
        </p>
        {space && <ContinueCard space={space} doc={latest} />}
        {loaded && <SpaceList spaces={recent} counts={counts} />}
        {status}
      </div>
      <PhoneHomeLinks />
    </div>
  );
};

const ContinueCard = ({ space, doc }: { space: Space; doc: Doc | undefined }) => {
  const { t } = useTranslation('screens');
  const { t: tChrome } = useTranslation('chrome');
  return (
    <Link
      to={doc ? routes.docWrite(space.id, doc.id) : routes.spaceWrite(space.id)}
      data-tour="tour-continue-writing"
      data-testid="phone-home-continue"
      className="mt-10 block bg-ink p-5 text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
    >
      <span className="block text-[14px] opacity-80">{t('home.continueWriting')}</span>
      <span className="mt-1.5 block font-serif text-[24px] leading-tight">{doc?.name ?? space.name}</span>
      {doc && (
        <span className="mt-1 block text-[14px] opacity-80">
          {space.name}, {formatRevisionAge(doc.updatedAt, tChrome)}
        </span>
      )}
    </Link>
  );
};

const SpaceList = ({ spaces, counts }: { spaces: Space[]; counts: Record<string, number> }) => {
  const { t } = useTranslation('screens');
  return (
    <section className="-mx-5 mt-8">
      {spaces.length > 0 && (
        <h2 className="px-5 pb-1 text-[13px] text-ink-3">{t('home.phone.spaces')}</h2>
      )}
      <ul>
        {spaces.map((space) => (
          <li key={space.id}>
            <Link to={routes.spaceWrite(space.id)} data-testid={`phone-home-space-${space.id}`} className={sheetRow}>
              <span className="min-w-0 flex-1 truncate">{space.name}</span>
              <span className="shrink-0 text-[14px] text-ink-3">
                {t('home.phone.documents', { count: counts[space.id] ?? 0 })}
              </span>
              <ChevronRight aria-hidden />
            </Link>
          </li>
        ))}
        <li className="[&>a]:border-b-0">
          <Link to={routes.templates()} data-testid="home-start-new-space" data-tour="tour-start-space" className={sheetRow}>
            <Plus aria-hidden />
            {t('home.startNewSpace')}
          </Link>
        </li>
      </ul>
    </section>
  );
};

const PhoneHomeLinks = () => {
  const { t } = useTranslation('screens');
  const deviceSync = usePeerCatchUp() !== null;
  const links = [
    { to: routes.settings(), label: t('home.phone.settings'), testId: 'phone-home-settings' },
    ...(deviceSync ? [{ to: routes.settings('deviceSync'), label: t('home.deviceSync'), testId: 'home-device-sync' }] : []),
    { to: routes.help(), label: t('home.phone.help'), testId: 'phone-home-help' },
    { to: routes.about(), label: t('home.phone.about'), testId: 'phone-home-about' },
  ];
  return (
    <nav aria-label={t('home.phone.links')} className="flex shrink-0 justify-between px-4 pb-3">
      {links.map(({ to, label, testId }) => (
        <Link key={to} to={to} data-testid={testId} className="flex h-11 items-center px-2 text-[15px] text-ink-2">
          {label}
        </Link>
      ))}
    </nav>
  );
};
