import { WriteSurface } from '@/features/writing';
import type { Doc } from '@/core/database/schema';
import { isLockedStatus } from '@/features/document-inspector/rules';

export const SplitLeftPane = ({ leftDoc }: { leftDoc: Doc | undefined }) =>
  leftDoc ? (
    <WriteSurface
      doc={leftDoc}
      mode="write"
      locked={isLockedStatus(leftDoc.meta.status)}
    />
  ) : null;
