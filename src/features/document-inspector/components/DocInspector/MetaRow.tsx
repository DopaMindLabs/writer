import { type ReactNode } from 'react';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { InfoLabel } from './InfoLabel';

export const MetaRow = ({
  label,
  value,
  warning = false,
  testId,
}: {
  label: string;
  value: ReactNode;
  warning?: boolean;
  testId?: string;
}) => (
  <div
    data-testid={testId}
    className="grid grid-cols-[88px_1fr] items-center gap-2.5 border-b border-rule/60 py-1.5"
  >
    <InfoLabel>{label}</InfoLabel>
    <span
      className={cn('font-serif text-[13px]', warning ? 'text-warning' : 'text-ink')}
    >
      {value}
    </span>
  </div>
);
