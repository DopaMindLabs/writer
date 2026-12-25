import { type ReactNode } from 'react';
import { InfoLabel } from './InfoLabel';

export const ControlRow = ({
  label,
  testId,
  children,
}: {
  label: string;
  testId?: string;
  children: ReactNode;
}) => (
  <div
    data-testid={testId}
    className="grid grid-cols-[88px_1fr] items-center gap-2.5 border-b border-rule/60 py-1.5"
  >
    <InfoLabel>{label}</InfoLabel>
    <div>{children}</div>
  </div>
);
