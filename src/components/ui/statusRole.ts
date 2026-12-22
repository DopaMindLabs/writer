import {
  AlertTriangle,
  Check,
  Info,
  X,
  type LucideIcon,
} from '@/components/libs/icons';

export type StatusKind = 'error' | 'warning' | 'success' | 'info';

export const STATUS_ICON: Record<StatusKind, LucideIcon> = {
  error: X,
  warning: AlertTriangle,
  success: Check,
  info: Info,
};

/** Icons take the brighter base step; the text beside them takes the role's text step. */
export const STATUS_ICON_TONE: Record<StatusKind, string> = {
  error: 'text-danger-base',
  warning: 'text-warning-base',
  success: 'text-success-base',
  info: 'text-info-base',
};
