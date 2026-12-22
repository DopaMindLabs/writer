import { useState, type SyntheticEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import type { Doc } from '@/db/schema';
import { appLogger } from '@/lib/appLogger';
import { renameDoc } from '@/lib/docs';

export const DocRenameForm = ({ doc, onDone }: { doc: Doc; onDone: () => void }) => {
  const { t } = useTranslation('chrome');
  const [name, setName] = useState(doc.name);
  const next = name.trim();

  const submit = (e: SyntheticEvent) => {
    e.preventDefault();
    onDone();
    if (next === doc.name) return;
    void renameDoc(doc.id, next).catch((err: unknown) => {
      appLogger.error('Failed to rename document', err);
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 px-5 pb-4">
      <TextField
        autoFocus
        value={name}
        onChange={(e) => { setName(e.target.value); }}
        onFocus={(e) => { e.currentTarget.select(); }}
        aria-label={t('docMenu.nameLabel')}
        data-testid="doc-menu-rename-input"
      />
      <Button type="submit" disabled={next === ''} data-testid="doc-menu-rename-save">
        {t('docMenu.renameSave')}
      </Button>
    </form>
  );
};
