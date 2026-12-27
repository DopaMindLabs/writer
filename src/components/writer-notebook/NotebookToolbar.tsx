import { useEffect, useRef, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { Camera, FilePlus, ImagePlus, type LucideIcon } from '@/components/libs/icons';
import { IconButton } from '@/components/ui/icon';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { FileInputTrigger } from '@/components/ui/FileInputTrigger';
import { SUPPORTED_PAGE_IMAGE_MIME_TYPES } from 'writer-notebook/browser';

interface NotebookToolbarProps {
  readonly onFiles: (files: File[]) => void;
  readonly disabled: boolean;
  readonly onBlank?: () => void;
  readonly focusChoose?: boolean;
}

const ACCEPTED_IMAGES = SUPPORTED_PAGE_IMAGE_MIME_TYPES.join(',');

export const NotebookToolbar = ({ onFiles, onBlank, disabled, focusChoose = false }: NotebookToolbarProps) => {
  const { t } = useTranslation('screens');
  const chooseButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (focusChoose) chooseButton.current?.focus();
  }, [focusChoose]);

  // Keep the pointer grace area of each tooltip local to its button.
  const action = (icon: LucideIcon, label: string, onClick?: () => void, ref?: Ref<HTMLButtonElement>) => (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <IconButton ref={ref} label={label} iconSize="md" icon={icon} strokeWidth={1.5}
            disabled={disabled || !onClick} onClick={onClick} className="disabled:opacity-50" />
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );

  return (
    <div role="group" aria-label={t('notebook.addPages')} className="flex shrink-0 items-center gap-0.5">
      <FileInputTrigger
        accept={ACCEPTED_IMAGES}
        multiple
        disabled={disabled}
        onPick={onFiles}
        data-testid="notebook-choose-photos-input"
      >
        {(open) => action(ImagePlus, t('notebook.choosePhotos'), open, chooseButton)}
      </FileInputTrigger>
      <FileInputTrigger
        accept={ACCEPTED_IMAGES}
        capture="environment"
        disabled={disabled}
        onPick={onFiles}
        data-testid="notebook-take-photo-input"
      >
        {(open) => action(Camera, t('notebook.takePhoto'), open)}
      </FileInputTrigger>
      {action(FilePlus, t('notebook.blankPage'), onBlank)}
    </div>
  );
};
