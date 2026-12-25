import { DialogPrimitiveClose } from '@dopamindlabs/writer-ui/dialog-parts';
import { Link } from '@dopamindlabs/writer-ui/Link';

export const ExternalMoreItem = ({ href, label }: { href: string; label: string }) => {
  return (
    <li>
      <DialogPrimitiveClose asChild>
        <Link
          href={href}
          className="flex w-full items-center border-b border-rule/60 px-1 py-3 text-[14px] text-ink hover:bg-paper-2"
        >
          {label}
        </Link>
      </DialogPrimitiveClose>
    </li>
  );
};
