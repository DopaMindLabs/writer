import type { Backup } from '@/core/database/schema';

export interface BackupRowProps {
  backup: Backup;
  onDownload: (backup: Backup) => void;
  onDelete: (backup: Backup) => void;
  onRestore?: (backup: Backup) => void;
}
