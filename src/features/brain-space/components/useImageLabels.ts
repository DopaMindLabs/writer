import { useTranslation } from 'react-i18next';

export const useImageLabels = () => {
  const { t } = useTranslation('common');
  return {
    openLabel: (name: string) => t('image.open', { name }),
    removeLabel: (name: string) => t('image.remove', { name }),
    preview: {
      description: t('image.description'),
      closeLabel: t('image.close'),
      previousLabel: t('image.previous'),
      nextLabel: t('image.next'),
    },
  };
};
