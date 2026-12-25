import { useTranslation } from 'react-i18next';
import { LanguagePicker } from '@/app/i18n/LanguagePicker';
import { TypographyH1, TypographyLead } from '@dopamindlabs/writer-ui/typography';
import { HELP_CATEGORIES, HelpSearch } from '@/features/help';
import { AllFeaturesLink } from './AllFeaturesLink';
import { CategoryCard } from './CategoryCard';

export const HelpLanding = ({ locale }: { readonly locale: string }) => {
  const { t } = useTranslation('help');
  return (
    <div data-testid="help-landing">
      <TypographyH1>{t('title')}</TypographyH1>
      <TypographyLead className="mt-3">{t('subtitle')}</TypographyLead>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
        <div className="min-w-0 flex-1">
          <HelpSearch />
        </div>
        <LanguagePicker
          ariaLabel={t('languagePickerLabel')}
          className="w-full sm:w-64 sm:shrink-0"
          data-testid="help-language-picker"
        />
      </div>
      <AllFeaturesLink />
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {HELP_CATEGORIES.map((category) => (
          <CategoryCard key={category.id} category={category} locale={locale} />
        ))}
      </div>
    </div>
  );
};
