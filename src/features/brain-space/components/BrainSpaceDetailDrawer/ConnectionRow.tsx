import { ButtonBase } from '@dopamindlabs/writer-ui/Button';
import { useTranslation } from 'react-i18next';
import { NOTE_KIND_LABEL } from '@/features/brain-space/data/noteKindLabel';
import type { Note } from '@/core/database/schema';
import { Icon, IconButton } from '@dopamindlabs/writer-ui/icon';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';

interface ConnectionRowProps {
  readonly direction: 'in' | 'out';
  readonly note: Note | undefined;
  readonly onFocus: () => void;
  readonly onDelete: () => void;
  readonly testIdBase: string;
}

export const ConnectionRow = ({
  direction,
  note,
  onFocus,
  onDelete,
  testIdBase,
}: ConnectionRowProps) => {
  const { t } = useTranslation('screens');
  const titleText = note?.title ?? '';
  const firstBodyLine = note?.body.split('\n')[0] ?? '';
  const label =
    titleText !== ''
      ? titleText
      : firstBodyLine !== ''
        ? firstBodyLine
        : t('brainSpace.drawer.untitledNote');
  return (
    <li
      data-testid={testIdBase}
      className="flex items-center gap-2 border border-rule bg-paper px-2 py-1.5"
    >
      <ButtonBase
        data-testid={`${testIdBase}-focus`}
        onClick={onFocus}
        disabled={!note}
        className="flex min-w-0 flex-1 items-center gap-2 text-left font-serif text-[13px] text-ink hover:underline disabled:cursor-not-allowed disabled:text-ink-4"
      >
        <Icon icon={direction} className="shrink-0 text-ink-3" />
        <span className="sr-only">
          {direction === 'out'
            ? t('brainSpace.drawer.outgoingConnection')
            : t('brainSpace.drawer.incomingConnection')}
        </span>
        <span className="min-w-0 truncate">{label}</span>
        {note && (
          <Eyebrow asChild>
            <span>{NOTE_KIND_LABEL[note.kind]}</span>
          </Eyebrow>
        )}
      </ButtonBase>
      <IconButton
        data-testid={`${testIdBase}-remove`}
        icon="remove"
        label={t('brainSpace.drawer.removeConnection')}
        buttonSize="sm"
        iconSize="xs"
        onClick={onDelete}
        className="h-5 w-5 text-ink-3"
      />
    </li>
  );
};
