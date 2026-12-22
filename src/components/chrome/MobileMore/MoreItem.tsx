import { DialogPrimitiveClose } from '@/components/ui/dialog.primitives';
import { Link } from '@/components/ui/Link';
import { sheetRow } from '@/components/ui/SheetRow.recipe';

export const MoreItem = ({ to, label }: { to: string; label: string }) => {
  return (
    <li>
      <DialogPrimitiveClose asChild>
        <Link
          to={to}
          className={sheetRow}
        >
          {label}
        </Link>
      </DialogPrimitiveClose>
    </li>
  );
};
