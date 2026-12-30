import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { NavShell } from '@/app/layouts/NavShell';
import type { NavTabDef, NavTabGroup } from '@dopamindlabs/writer-ui/NavTabs';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { LanguagePicker } from '@/app/i18n/LanguagePicker';
import { invariant } from '@/shared/utils/invariant';
import { routes } from '@/app/routes/routes';
import { getArticlesByCategory, getHelpDoc, HELP_CATEGORIES, HelpArticle } from '@/features/help';
import { HelpLanding } from './Help/HelpLanding';

const OVERVIEW_ID = 'overview';

const useHelpNavGroups = (locale: string): NavTabGroup[] => {
  const { t } = useTranslation('help');
  const groups: NavTabGroup[] = [
    {
      label: t('navGroup'),
      tabs: [{ id: OVERVIEW_ID, label: t('navOverview') }],
    },
  ];
  for (const category of HELP_CATEGORIES) {
    const tabs = getArticlesByCategory(category.id).reduce<NavTabDef[]>(
      (acc, article) => {
        const doc = getHelpDoc(article.slug, locale);
        if (doc) acc.push({ id: article.slug, label: doc.title });
        return acc;
      },
      [],
    );
    if (tabs.length > 0) {
      groups.push({ label: t(`categories.${category.id}`), tabs });
    }
  }
  return groups;
};

export const HelpScreen = () => {
  const { t, i18n } = useTranslation('help');
  const locale = i18n.language;
  const { slug } = useParams();
  const navigate = useNavigate();
  const groups = useHelpNavGroups(locale);
  const active = slug ?? OVERVIEW_ID;

  const handleSelect = (id: string) => {
    void navigate(id === OVERVIEW_ID ? routes.help() : routes.helpArticle(id));
  };

  const renderMain = () => {
    if (slug === undefined) return <HelpLanding locale={locale} />;
    invariant(slug.length > 0, 'help article slug is empty');
    return <HelpArticle slug={slug} />;
  };

  const showMachineNotice = locale !== 'en';

  return (
    <NavShell
      variant="global"
      subtitle={t('shellSubtitle')}
      navLabel={t('navAria')}
      groups={groups}
      active={active}
      onSelect={handleSelect}
    >
      {showMachineNotice ? (
        <div
          role="note"
          data-testid="help-machine-translation-banner"
          className="mb-6 border border-rule bg-paper-2 p-3 text-[13px] text-ink-2"
        >
          <div className="mb-1 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <Eyebrow>{t('machineTranslationBanner.label')}</Eyebrow>
            <LanguagePicker
              ariaLabel={t('languagePickerLabel')}
              className="w-full sm:w-64 sm:shrink-0"
              data-testid="help-banner-language-picker"
            />
          </div>
          {t('machineTranslationBanner.body')}
        </div>
      ) : null}
      {renderMain()}
    </NavShell>
  );
};
