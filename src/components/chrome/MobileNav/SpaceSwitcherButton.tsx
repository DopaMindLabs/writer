import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronsUpDown } from '@/components/libs/icons';
import { useSpace } from '@/hooks/useSpaces';
import { SpaceSwitcherSheet } from './SpaceSwitcherSheet';

/** The drawer's heading: names the open space and switches to another. */
export const SpaceSwitcherButton = ({ spaceId }: { spaceId: string }) => {
  const { t } = useTranslation('chrome');
  const space = useSpace(spaceId);
  const [open, setOpen] = useState(false);
  const name = space?.name ?? '…';
  return (
    <>
      <button
        type="button"
        data-testid="space-switcher"
        aria-label={t('spaceSwitcher.open', { name })}
        aria-haspopup="dialog"
        onClick={() => { setOpen(true); }}
        className="flex min-h-[60px] w-full items-center gap-3 border-b border-rule px-5 text-left active:bg-paper focus-visible:bg-paper focus-visible:outline-none"
      >
        <span className="min-w-0 flex-1 truncate font-serif text-[20px] font-medium leading-tight text-ink">
          {name}
        </span>
        <ChevronsUpDown className="h-[18px] w-[18px] shrink-0 text-ink-3" aria-hidden />
      </button>
      <SpaceSwitcherSheet spaceId={spaceId} open={open} onOpenChange={setOpen} />
    </>
  );
};
