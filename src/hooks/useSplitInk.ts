import { groupPages } from 'writer-notebook/core';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { db } from '@/db/db';
import { useWriterNotebookAssets } from './useWriterNotebookPages';
import { useKeyedEncryptedLiveQuery } from './useEncryptedLiveQuery';

const notebookPages = async (spaceId: string) => {
  const [books, pages] = await Promise.all([
    db.writerNotebooks.where('spaceId').equals(spaceId).toArray(),
    db.writerNotebookPages.where('spaceId').equals(spaceId).toArray(),
  ]);
  return books.flatMap((book) => {
    const ordered = pages.filter((page) => page.notebookId === book.id)
      .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
    return groupPages(book.folders ?? [], ordered).flatMap((group) => {
      const name = group.folder ? book.title + ' / ' + group.folder.title : book.title;
      return group.pages.flatMap((page, index) => page.kind === 'ink' ? [{
        page, name, number: index + 1, pane: 'notebook:' + book.id, value: 'ink:' + page.id,
      }] : []);
    });
  });
};

export const useSplitInk = (spaceId: string) => {
  const { t } = useTranslation('screens');
  const [params, setParams] = useSearchParams();
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const items = useKeyedEncryptedLiveQuery(spaceId, notebookPages, []);
  const withParam = params.get('with');
  const id = params.get('page');
  const selected = items?.find((item) => item.pane === withParam && item.page.id === id);
  const assets = useWriterNotebookAssets(spaceId, selected?.page.notebookId);
  useEffect(() => {
    if (!items || !withParam?.startsWith('notebook:') || selected) return;
    const fallback = items.find((item) => item.pane === withParam);
    const next = new URLSearchParams(params);
    if (fallback) next.set('page', fallback.page.id);
    else {
      next.delete('page');
      next.set('with', 'dump');
    }
    setParams(next, { replace: true });
  }, [items, selected, withParam, params, setParams]);
  const choose = (value: string) => {
    const item = items?.find((row) => row.value === value);
    if (!item) return false;
    const next = new URLSearchParams(params);
    next.set('with', item.pane);
    next.set('page', item.page.id);
    setParams(next, { replace: true });
    return true;
  };
  return {
    slot, setSlot, choose, assets, selected,
    options: (items ?? []).map(({ value, name, number }) =>
      ({ value, label: t('ink.split', { name, page: number }) })),
  };
};
