import { type ReactNode } from 'react';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';

export const InfoLabel = ({ children }: { children: ReactNode }) => (
  <Eyebrow asChild>
    <span>{children}</span>
  </Eyebrow>
);
