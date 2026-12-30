import {
  Icon,
  InfoIcon,
  LightbulbIcon,
  TypographyLabel,
  TypographyLead,
  TypographyP,
} from '@dopamindlabs/writer-ui';
import { useTranslation } from 'react-i18next';
import { APP_VERSION_LABEL } from '@/core/config/version';

export const AboutStatusSection = () => {
  const { t } = useTranslation(['screens', 'common']);
  return (
    <section className="mt-12 border-t border-rule pt-8">
      <TypographyLabel
        className="text-info"
      >
        {t('about.statusLabel')}
      </TypographyLabel>
      <div className="mt-3 flex gap-3 border-l-2 border-info-base bg-info-bg px-4 py-3">
        <Icon icon={InfoIcon} size="md" className="mt-1 shrink-0 text-info-bg-icon" />
        <TypographyLead className="text-info-bg-ink">
          <strong className="font-semibold">
            {t('about.statusValueStrong', { version: APP_VERSION_LABEL })}
          </strong>
          {t('about.statusValueRest')}
        </TypographyLead>
      </div>
      <div className="mt-6 space-y-6">
        <TypographyP>
          {t('about.feedbackBefore')}
          <Icon icon={LightbulbIcon} size="md" className="inline-block" />
          {t('about.feedbackAfter')}
        </TypographyP>
      </div>
    </section>
  );
};
