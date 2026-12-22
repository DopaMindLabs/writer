import { useTranslation } from 'react-i18next';
import { Link } from '@/components/ui/Link';
import { cn } from '@/lib/utils';
import type { TabItem } from './useTabItems';

export const MobileTab = ({ item, active }: { item: TabItem; active: boolean }) => {
  const { t } = useTranslation('chrome');
  const className = cn(
    'flex flex-1 flex-col items-center justify-center gap-1 px-1 text-[12px] leading-none transition-colors active:text-ink',
    active ? 'font-medium text-ink' : 'text-ink-3 hover:text-ink',
  );
  const inner = (
    <>
      <item.Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2 : 1.6} aria-hidden />
      <span className="first-letter:uppercase">{t(`mobileTabs.${item.key}`)}</span>
    </>
  );
  if (item.href) {
    return (
      <Link
        data-testid={`mobile-tabs-${item.key}`}
        to={item.href}
        aria-current={active ? 'page' : undefined}
        className={className}
      >
        {inner}
      </Link>
    );
  }
  return (
    <button
      data-testid={`mobile-tabs-${item.key}`}
      type="button"
      onClick={item.onClick}
      aria-pressed={active}
      className={className}
    >
      {inner}
    </button>
  );
};
