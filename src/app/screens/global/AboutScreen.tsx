import { Icon } from '@dopamindlabs/writer-ui/icon';
import { useTranslation } from 'react-i18next';
import { BlockQuote } from '@dopamindlabs/writer-ui/block-quote';
import { Link } from '@dopamindlabs/writer-ui/Link';
import {
  TypographyH1,
  TypographyLabel,
  TypographyLead,
  TypographyP,
} from '@dopamindlabs/writer-ui/typography';
import { PageNav } from '@/app/navigation/PageNav';
import { EXTERNAL_LINKS } from '@/app/routes/routes';
import { AboutStatusSection } from './About/AboutStatusSection';

export const AboutScreen = () => {
  const { t } = useTranslation(['screens', 'common']);
  return (
    <div className="flex h-full w-full flex-col overflow-auto bg-paper text-ink">
      <PageNav />

      <div
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-2xl flex-col px-5 pt-10 pb-16 md:px-12 md:pt-16 md:pb-24"
      >
        <TypographyH1>{t('about.greeting')}</TypographyH1>
        <div className="mt-12 space-y-6">
          <TypographyP>{t('about.paragraph1')}</TypographyP>
          <TypographyP>
            {t('about.paragraph2Before')}
            <Icon icon="about" size="md" className="inline-block" />
            {t('about.paragraph2After')}
          </TypographyP>
          <TypographyP>{t('about.paragraph3')}</TypographyP>

          <TypographyP>
            {t('about.paragraph4Before')}
            <Link
              href={EXTERNAL_LINKS.license}
              className="underline decoration-rule underline-offset-4 hover:decoration-ink hover:text-ink"
            >
              {t('about.licenseLinkText')}
            </Link>
          </TypographyP>
          <BlockQuote cite={<>&mdash; Arsi &ldquo;Hakita&rdquo; Patala</>}>
            <p>
              &lsquo;Culture shouldn&rsquo;t exist only for those who can afford
              it&rsquo;
            </p>
          </BlockQuote>
        </div>

        <AboutStatusSection />

        <section className="mt-8 border-t border-rule pt-8">
          <TypographyLabel>
            {t('about.sourceLabel')}
          </TypographyLabel>
          <TypographyLead className="mt-3">
            <Link
              href={EXTERNAL_LINKS.githubSource}
              className="underline decoration-rule underline-offset-4 hover:decoration-ink hover:text-ink"
            >
              {t('github', { ns: 'common' })}
            </Link>
          </TypographyLead>
        </section>
      </div>
    </div>
  );
};
