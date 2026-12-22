import type { ReactNode } from 'react';

interface EmptyScreenProps {
  title: string;
  body: string;
  /** The one next step. */
  children?: ReactNode;
}

/** A screen with nothing on it yet: what happened, and one way forward. */
export const EmptyScreen = ({ title, body, children }: EmptyScreenProps) => (
  <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
    <h1 className="text-balance font-serif text-[26px] leading-tight text-ink">{title}</h1>
    <p className="text-pretty text-[16px] leading-normal text-ink-3">{body}</p>
    {children && <div className="mt-4 w-full max-w-xs">{children}</div>}
  </div>
);
