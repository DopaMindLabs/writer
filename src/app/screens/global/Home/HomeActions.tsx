import { useTranslation } from 'react-i18next';
import { Link } from '@dopamindlabs/writer-ui/Link';
import { routes } from '@/app/routes/routes';
import { ArrowRightIcon, Icon } from '@dopamindlabs/writer-ui';

export const HomeActions = ({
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
          <Icon icon={ArrowRightIcon} className="shrink-0 self-center text-ink-3" />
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
        <Icon icon={ArrowRightIcon} className="shrink-0 self-center text-ink-3" />
      </Link>
    </div>
  );
};
