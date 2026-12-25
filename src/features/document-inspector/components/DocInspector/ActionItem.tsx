import { Kbd } from '@dopamindlabs/writer-ui/Kbd';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';

interface ActionItemProps {
  text: string;
  /** A platform-neutral chord for {@link Kbd}, e.g. `mod+e`. */
  keys?: string;
  badge?: string;
}

export const ActionItem = ({ text, keys, badge }: ActionItemProps) => (
  <div className="flex items-center gap-2 px-4 py-1.5 text-[13px] text-ink-2 hover:bg-paper hover:text-ink">
    <span className="flex-1">{text}</span>
    {badge && (
      <Eyebrow asChild size={9} tone="ink3">
        <span>{badge}</span>
      </Eyebrow>
    )}
    {keys && <Kbd keys={keys} />}
  </div>
);
