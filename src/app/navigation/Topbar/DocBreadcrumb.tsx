import { EditableDocName } from './EditableDocName';

interface DocBreadcrumbProps {
  docId: string | null;
  docName?: string;
  spaceName?: string;
  focus: boolean;
  crumbSuffix?: string;
}

export const DocBreadcrumb = ({
  docId,
  docName,
  spaceName,
  focus,
  crumbSuffix,
}: DocBreadcrumbProps) => {
  return (
    <div className="flex min-w-0 items-center gap-1.5 font-serif text-[14px] text-ink-3">
      {!focus && <span className="hidden md:inline">{spaceName ?? '…'}</span>}
      {docName && (
        <>
          {!focus && (
            <span className="hidden text-ink-3 md:inline">/</span>
          )}
          <EditableDocName docId={docId} docName={docName} />
          {crumbSuffix && (
            <span
              data-testid="topbar-crumb-suffix"
              className="hidden shrink-0 text-ink-3 md:inline"
            >
              {crumbSuffix}
            </span>
          )}
        </>
      )}
    </div>
  );
};
