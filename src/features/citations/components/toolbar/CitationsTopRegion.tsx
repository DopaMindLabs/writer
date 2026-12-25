import type { CitationsController } from '@/features/citations/hooks/useCitationsPaneController';
import { CitationsBanners } from './CitationsBanners';
import { CitationsHeader } from './CitationsHeader';
import { CitationsToolbar } from './CitationsToolbar';

interface CitationsTopRegionProps {
  ctrl: CitationsController;
  spaceId: string;
  xPad: string;
  isCompact: boolean;
}

export const CitationsTopRegion = ({
  ctrl: c,
  spaceId,
  xPad,
  isCompact,
}: CitationsTopRegionProps) => {
  return (
    <>
      <CitationsHeader
        xPad={xPad}
        isCompact={isCompact}
        count={c.totalInSpace}
      />

      <CitationsToolbar
        xPad={xPad}
        query={c.query}
        adding={c.adding}
        onQueryChange={(v) => { c.setQuery(v); }}
        onToggleAdding={() => { c.setAdding((v) => !v); }}
        onUploadClick={() => c.fileInputRef.current?.click()}
        fileInputRef={c.fileInputRef}
        onFile={(e) => { void c.handleFile(e); }}
      />

      <CitationsBanners
        xPad={xPad}
        status={c.status}
        spaceId={spaceId}
        selectedCount={c.selected.size}
        adding={c.adding}
        onClearSelected={() => { c.setSelected(new Set()); }}
        onBulkDelete={() => { void c.handleBulkDelete(); }}
        onBulkSetType={(t) => { void c.handleBulkSetType(t); }}
        onCloseAdding={() => { c.setAdding(false); }}
        onStatus={c.setStatus}
      />
    </>
  );
};
