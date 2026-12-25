import type { Mode } from '@/app/navigation/ModeToggle';

export interface TopbarToolsProps {
  spaceId: string;
  docId: string | null;
  mode: Mode;
  fallbackDocId?: string | null;
  focus: boolean;
  onCitations: boolean;
}
