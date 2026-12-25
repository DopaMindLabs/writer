import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@dopamindlabs/writer-ui/dropdown-menu';
import { IconButton } from '@dopamindlabs/writer-ui/icon';
import { MoreHorizontal } from '@dopamindlabs/writer-ui/icons';
import { routes } from '@/app/routes/routes';

interface PdfReaderOverflowMenuProps {
  spaceId: string;
  onFilePdf: () => Promise<boolean>;
  canZoomIn: boolean;
  canZoomOut: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
}

export const PdfReaderOverflowMenu = ({
  spaceId,
  onFilePdf,
  canZoomIn,
  canZoomOut,
  onZoomIn,
  onZoomOut,
  onResetZoom,
}: PdfReaderOverflowMenuProps) => {
  const { t } = useTranslation('screens');
  const navigate = useNavigate();
  const file = async () => {
    if (await onFilePdf()) await navigate(routes.brainSpace(spaceId));
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton
          icon={MoreHorizontal}
          label={t('pdfReader.overflow')}
          data-testid="pdf-rail-overflow"
          className="h-8 w-8"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="left" align="end">
        <DropdownMenuItem disabled={!canZoomIn} onSelect={onZoomIn}>
          {t('pdfReader.menu.zoomIn')}
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!canZoomOut} onSelect={onZoomOut}>
          {t('pdfReader.menu.zoomOut')}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onResetZoom}>
          {t('pdfReader.menu.resetZoom')}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => { void file(); }}>
          {t('pdfReader.menu.addToBrainSpace')}
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            void navigate(routes.mediaLibrary(spaceId));
          }}
        >
          {t('pdfReader.menu.openLibrary')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
