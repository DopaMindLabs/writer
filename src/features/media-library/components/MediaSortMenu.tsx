import { ButtonBase } from '@dopamindlabs/writer-ui/Button';
import { Icon } from '@dopamindlabs/writer-ui/icon';
import { useTranslation } from 'react-i18next';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@dopamindlabs/writer-ui/dropdown-menu';
import type { MediaSort } from '@/features/media-library/utils/libraryView';

interface MediaSortMenuProps {
  value: MediaSort;
  onChange: (sort: MediaSort) => void;
}

const OPTIONS: { value: MediaSort; labelKey: string }[] = [
  { value: 'recent', labelKey: 'mediaLibrary.list.sortRecent' },
  { value: 'name', labelKey: 'mediaLibrary.list.sortName' },
  { value: 'pages', labelKey: 'mediaLibrary.list.sortPages' },
];

/** The sort dropdown: a caption `Sort: {value} ▾` trigger over the three orders. */
export const MediaSortMenu = ({ value, onChange }: MediaSortMenuProps) => {
  const { t } = useTranslation('screens');
  const current = OPTIONS.find((option) => option.value === value) ?? OPTIONS[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <ButtonBase
          data-testid="media-library-sort"
          className="flex items-center gap-1 text-ink-3 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink"
        >
          <Eyebrow>{t('mediaLibrary.list.sortValue', { value: t(current.labelKey) })}</Eyebrow>
          <Icon icon="sort" size="xs" />
        </ButtonBase>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {OPTIONS.map((option) => (
          <DropdownMenuItem
            key={option.value}
            data-testid={`media-library-sort-${option.value}`}
            onSelect={() => { onChange(option.value); }}
          >
            {t(option.labelKey)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
