import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_NOTEBOOK_LIMITS } from 'writer-notebook/core';
import { Check, X } from '@/components/libs/icons';
import { IconButton } from '@/components/ui/icon';
import { TextField } from '@/components/ui/TextField';
import type { NotebookFolders } from '@/hooks/useNotebookFolders';

export const FolderNameField = ({ folders }: { folders: NotebookFolders }) => {
  const { t } = useTranslation('screens');
  const [name, setName] = useState(folders.draft?.folder?.title ?? '');
  return (
    <form className="flex items-center pl-[34px] pr-1"
      onSubmit={(event) => { event.preventDefault(); folders.submit(name); }}>
      <TextField autoFocus variant="bare" className="h-7 min-w-0 flex-1 border-b border-ink text-xs font-medium" value={name}
        aria-label={t('notebook.folderName')} placeholder={t('notebook.folderName')}
        maxLength={DEFAULT_NOTEBOOK_LIMITS.maxTitleLength} onFocus={(event) => { event.target.select(); }}
        onChange={(event) => { setName(event.target.value); }}
        onKeyDown={(event) => { if (event.key === 'Escape') { event.preventDefault(); folders.cancel(); } }} />
      <IconButton className="size-6" type="submit" icon={Check} label={t('notebook.saveFolder')} disabled={!name.trim()} />
      <IconButton className="size-6" icon={X} label={t('notebook.cancel')} onClick={folders.cancel} />
    </form>
  );
};
