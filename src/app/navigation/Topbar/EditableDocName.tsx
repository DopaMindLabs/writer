import { ButtonBase } from '@dopamindlabs/writer-ui/Button';
import { useEffect, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { renameDoc } from '@/features/documents/services';
import { TextField } from '@dopamindlabs/writer-ui/TextField';

interface EditableDocNameProps {
  docId: string | null;
  docName: string;
}

export const EditableDocName = ({ docId, docName }: EditableDocNameProps) => {
  const { t } = useTranslation('chrome');
  const [editingDoc, setEditingDoc] = useState(false);
  const [draftDocName, setDraftDocName] = useState(docName);

  useEffect(() => {
    if (!editingDoc) setDraftDocName(docName);
  }, [docName, editingDoc]);

  const commitDocName = async () => {
    setEditingDoc(false);
    if (!docId) return;
    const next = draftDocName.trim();
    if (!next || next === docName) return;
    await renameDoc(docId, next);
  };

  const onDocKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      (e.target as HTMLInputElement).blur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setDraftDocName(docName);
      setEditingDoc(false);
    }
  };

  if (editingDoc) {
    return (
      <TextField
        data-testid="topbar-doc-name-input"
        variant="bare"
        autoFocus
        value={draftDocName}
        onChange={(e) => { setDraftDocName(e.target.value); }}
        onBlur={() => { void commitDocName(); }}
        onFocus={(e) => { e.currentTarget.select(); }}
        onKeyDown={onDocKeyDown}
        aria-label={t('topbar.renameDoc')}
        className="w-40 font-serif text-[14px] font-medium"
      />
    );
  }
  return (
    <ButtonBase
      data-testid="topbar-doc-name"
      onDoubleClick={() => { if (docId) setEditingDoc(true); }}
      disabled={!docId}
      title={docId ? t('topbar.renameDoc') : undefined}
      className="min-w-0 cursor-text truncate text-left font-medium text-ink hover:text-ink"
    >
      {docName}
    </ButtonBase>
  );
};
