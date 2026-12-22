import type { ReactNode } from 'react';

export interface SplitPanesProps {
  backTo: string;
  leftName: string;
  rightName: string;
  leftContent: ReactNode;
  rightHeader: ReactNode;
  rightContent: ReactNode;
  aside?: ReactNode;
}
