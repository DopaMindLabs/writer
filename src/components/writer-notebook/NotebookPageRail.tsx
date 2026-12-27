import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { WriterNotebookAsset, WriterNotebookPage } from '@/db/schema';
import type { NotebookFolders } from '@/hooks/useNotebookFolders';
import { NotebookFolderRail } from './folders/NotebookFolderRail';
import { NotebookPageThumbnail } from './NotebookPageThumbnail';

interface NotebookPageRailProps {
  readonly folders?: NotebookFolders;
  readonly pages: readonly WriterNotebookPage[];
  readonly assets: readonly WriterNotebookAsset[];
  readonly selectedPageId: string | null;
  readonly focusPageId?: string | null;
  readonly onSelect: (pageId: string) => void;
}

const groupAssets = (assets: readonly WriterNotebookAsset[]) => {
  const groups = new Map<string, WriterNotebookAsset[]>();
  for (const asset of assets) {
    const group = groups.get(asset.pageId) ?? [];
    group.push(asset);
    groups.set(asset.pageId, group);
  }
  return groups;
};

export const NotebookPageRail = ({
  pages, assets, selectedPageId, focusPageId, onSelect, folders,
}: NotebookPageRailProps) => {
  const { t } = useTranslation('screens');
  const groups = useMemo(() => groupAssets(assets), [assets]);
  const thumbnails = (list: readonly WriterNotebookPage[], unfiled = false) => list.length > 0 && (
    <div className="flex gap-2 overflow-auto p-2 md:grid md:grid-cols-[4rem_4rem] md:overflow-visible md:pb-3 md:pl-[34px] md:pt-1">
      {list.map((page, index) => {
        const rows = groups.get(page.id);
        const thumbnail = rows?.find(({ id }) => id === page.thumbnailAssetId);
        return thumbnail || page.kind === 'ink' ? (
          <NotebookPageThumbnail
            key={page.id}
            blob={thumbnail?.blob}
            ink={page.kind === 'ink' ? page : undefined}
            assets={rows}
            pageNumber={index + 1}
            selected={page.id === selectedPageId}
            focusWhenSelected={page.id === focusPageId}
            unfiled={unfiled}
            dragId={folders ? page.id : undefined}
            picked={folders?.picked.length ? folders.picked.includes(page.id) : undefined}
            onSelect={(extend) => {
              if (folders) folders.select(page.id, extend);
              else onSelect(page.id);
            }}
          />
        ) : null;
      })}
    </div>
  );
  return (
    <nav aria-label={t('notebook.pageRail')} className="shrink-0 overflow-auto border-b border-rule bg-paper-2 md:w-52 md:border-b-0 md:border-r md:py-2">
      {folders ? <NotebookFolderRail folders={folders} selectedPageId={selectedPageId}
        thumbnails={(group) => thumbnails(group.pages, !group.folder && !!folders.active.folder)} /> : thumbnails(pages)}
    </nav>
  );
};
