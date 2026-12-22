import type { ReactNode } from 'react';

export const MenuGroup = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <div className="[&:last-child_li:last-child>*]:border-b-0">
    <h3 className="px-5 pb-1.5 pt-3 text-[12px] font-normal text-ink-3">{label}</h3>
    <ul className="flex flex-col">{children}</ul>
  </div>
);
