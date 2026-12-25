import { useRef, useState, useEffect } from 'react';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import type { OpenRowState } from '@/features/citations/citations.types';
import { usePagedCitations } from './useCitations';
import { useImportActions } from './useImportActions';
import { useMutationActions } from './useMutationActions';
import { useRowSelection } from './useRowSelection';

const PAGE_SIZE = 25;

const SEARCH_DEBOUNCE_MS = 200;

export const useCitationsPaneController = (
  spaceId: string,
  spaceName: string | undefined,
) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [adding, setAdding] = useState(false);
  const [openRow, setOpenRow] = useState<OpenRowState>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    setPage(0);
    setSelected(new Set());
    setOpenRow(null);
  }, [query, spaceId]);

  const debouncedQuery = useDebouncedValue(query, SEARCH_DEBOUNCE_MS);
  const paged = usePagedCitations(spaceId, {
    page,
    pageSize: PAGE_SIZE,
    query: debouncedQuery,
  });
  const selection = useRowSelection(paged.rows, selected, setSelected);
  const importActions = useImportActions({
    spaceId,
    spaceName,
    fileInputRef,
    setStatus,
  });
  const mutationActions = useMutationActions({
    selected,
    setStatus,
    setSelected,
    setOpenRow,
  });

  return {
    fileInputRef,
    status,
    setStatus,
    query,
    setQuery,
    setPage,
    adding,
    setAdding,
    openRow,
    setOpenRow,
    selected,
    setSelected,
    ...paged,
    ...selection,
    ...importActions,
    ...mutationActions,
  };
};

export type CitationsController = ReturnType<typeof useCitationsPaneController>;
