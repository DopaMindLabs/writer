import { DialogPrimitiveClose } from '@/components/ui/dialog.primitives';
import { Link } from '@/components/ui/Link';
import { sheetRow } from '@/components/ui/SheetRow.recipe';

export const ExternalMoreItem = ({ href, label }: { href: string; label: string }) => {
  return (
    <li>
      <DialogPrimitiveClose asChild>
        <Link
          href={href}
          className={sheetRow}
        >
          {label}
        </Link>
      </DialogPrimitiveClose>
    </li>
  );
};
