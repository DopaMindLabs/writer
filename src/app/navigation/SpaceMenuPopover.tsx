import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useBackups } from '@/features/backups';
import type { Space } from '@/core/database/schema';
import { createSpaceBackup } from '@/features/backups/storage';
import { useFileDownload } from '@/shared/utils/files/fileDownloadContext';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { SpaceMenuItems } from './SpaceMenuPopover/SpaceMenuItems';

interface SpaceMenuPopoverProps {
  space: Space;
  onRename: () => void;
}

export const SpaceMenuPopover = ({ space, onRename }: SpaceMenuPopoverProps) => {
  const downloadBlob = useFileDownload();
  const { t } = useTranslation('chrome');
  const backups = useBackups(space.id);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const { backup, filename } = await createSpaceBackup(space.id);
      await downloadBlob(backup.payload, filename);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      data-testid="space-menu-popover"
      className="w-60 bg-paper font-sans pb-1.5"
    >
      <div className="border-b border-rule px-3.5 pb-2.5 pt-3">
        <div className="font-serif text-[15px] tracking-tight text-ink">
          {space.name}
        </div>
        <Eyebrow className="mt-0.5">
          {t('spaceMenu.thisSpace')}
        </Eyebrow>
      </div>

      <SpaceMenuItems
        space={space}
        onRename={onRename}
        backups={backups}
        exporting={exporting}
        onExport={() => { void handleExport(); }}
      />
    </div>
  );
};
