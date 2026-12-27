import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { serializeDocument, type PaperDocument } from '@dopamindlabs/writer-paper/core';
import { exportPNG, exportSVG } from '@dopamindlabs/writer-paper/export';
import { useFileDownload } from '@/lib/fileDownloadContext';
import { inkDiff } from '@/lib/writerNotebookIntegration/inkDocument';
import type { useInkSession } from './useInkSession';

type Format = 'png' | 'svg' | 'json';

const renderCopy = async (doc: PaperDocument, format: Format) => {
  if (format === 'json') return new Blob([serializeDocument(doc)], { type: 'application/json' });
  const render = format === 'png' ? exportPNG : exportSVG;
  return render(doc, { background: 'white', includeGuides: false });
};

export const useInkFiles = ({ api, queue }: ReturnType<typeof useInkSession>) => {
  const { t } = useTranslation('screens');
  const download = useFileDownload();
  const [error, setError] = useState('');
  return {
    error, clear: () => { setError(''); },
    onInvalid: () => { setError(t('ink.badImport')); },
    replace: (doc: PaperDocument) => {
      if (!api || api.getState().readOnly) return;
      const changes = inkDiff(api.getDocument(), doc);
      api.loadDocument(doc);
      queue.add(changes);
      setError('');
    },
    saveCopy: (format: Format) => {
      if (!api) return;
      setError('');
      void renderCopy(api.getDocument(), format)
        .then((blob) => download(blob, 'paper-page.' + format))
        .catch(() => { setError(t('ink.badExport')); });
    },
  };
};
