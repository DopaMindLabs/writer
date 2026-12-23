import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { inspectPdf, type Inspection } from '@dopamindlabs/writer-pdf/inspection';
import { fetchPdf, projectMarks, type Client } from '@dopamindlabs/writer-pdf/zotero';
import { AttachmentActions, PaperDetails, useConnection } from '@dopamindlabs/writer-pdf/zotero-ui';
import { sourceSchema, type Paper } from '@dopamindlabs/writer-pdf/library';
import { usePdfViewport } from '@dopamindlabs/writer-pdf/viewport';
import { rememberIndex } from '@/lib/media/paperIndex';
import { research } from '@/lib/media/research';
import { LinkedContext } from '@/hooks/useResearchPaper';
import { routes } from '@/lib/routes';
import { useFileDownload } from '@/lib/fileDownloadContext';
import { PdfReaderSurface } from './PdfReaderSurface';

interface Props {
  paper: Paper;
  back?: () => void;
}
interface Loaded {
  file: Blob;
  scan: Inspection;
  key: string;
  client: Client;
}
const useFile = (paper: Paper, client?: Client) => {
  const [loaded, set] = useState<Loaded>();
  const [error, fail] = useState('');
  const [nonce, retry] = useState(0);
  const key = JSON.stringify(paper.source);
  const active = paper.state === 'active';
  useEffect(() => {
    const source = sourceSchema.parse(JSON.parse(key));
    if (!client || !active || source.kind !== 'zotero' || source.referenceOnly || client.account !== source.account)
      return;
    const abort = new AbortController();
    const load = async () => {
      const file = await fetchPdf(client, source, { signal: abort.signal });
      const scan = await inspectPdf(file);
      if (!abort.signal.aborted) {
        set({ key, file, scan, client });
        fail('');
      }
    };
    void load().catch(() => {
      if (!abort.signal.aborted)
        fail('The PDF is unavailable on this device. Try Zotero Desktop or check file access.');
    });
    return () => {
      abort.abort();
    };
  }, [active, client, key, nonce]);
  const data = active && loaded?.key === key && loaded.client === client ? loaded : undefined;
  useEffect(() => {
    if (data)
      void rememberIndex(paper, data.scan).catch(() => {
        /* The index is optional. */
      });
  }, [paper, data]);
  return {
    data,
    error,
    again: () => {
      fail('');
      retry((n) => n + 1);
    },
  };
};
const pdfName = (title: string) =>
  (title
    .replace(/\.pdf$/i, '')
    .replace(/[\\/:\p{Cc}]/gu, '-')
    .replace(/^\.+/, '')
    .trim()
    .slice(0, 128) || 'Paper') + '.pdf';
const Content = ({ paper, data }: { paper: Paper; data: Loaded }) => {
  const view = usePdfViewport();
  const item = {
    id: paper.id,
    spaceId: paper.scope,
    name: paper.title,
    blob: data.file,
    size: data.file.size,
    pageCount: data.scan.frames.length,
    mime: 'application/pdf' as const,
    createdAt: paper.createdAt,
    updatedAt: paper.createdAt,
  };
  return (
    <LinkedContext.Provider value={{ paper, frames: data.scan.frames, canWrite: data.client.permissions.write }}>
      <PdfReaderSurface item={item} spaceId={paper.scope} view={view} />
    </LinkedContext.Provider>
  );
};
export const LinkedReader = ({ paper, back }: Props) => {
  const navigate = useNavigate();
  const download = useFileDownload();
  const { client, error: syncError } = useConnection(research);
  const [open, toggle] = useState(false);
  const { data, error, again } = useFile(paper, client);
  const close =
    back ??
    (() => {
      void navigate(routes.mediaLibrary(paper.scope));
    });
  return (
    <section className="flex h-full min-h-0 w-full flex-col">
      <div className="zotero flex items-center gap-2 border-b border-rule px-3">
        <button onClick={close}>Library</button>
        <h1 className="flex-1 truncate font-serif">{paper.title}</h1>
        <button
          aria-expanded={open}
          onClick={() => {
            toggle(!open);
          }}
        >
          Zotero · {client?.permissions.write ? 'Sync' : 'Read only'}
        </button>
      </div>
      {syncError && <p role="status">{syncError}</p>}
      <div className="flex min-h-0 flex-1">
        {data && <Content paper={paper} data={data} />}
        {(!data || open) && (
          <aside className="w-full overflow-y-auto p-4 md:max-w-md">
            {error && (
              <p role="alert">
                {error} <button onClick={again}>Retry</button>
              </p>
            )}
            <PaperDetails
              controller={research}
              paper={paper}
              download={data ? async () => download(data.file, pdfName(paper.title)) : undefined}
            />
            <AttachmentActions controller={research} paper={paper} />
            {projectMarks(paper, []).map((mark) => (
              <blockquote key={mark.id} className="my-3 border-l-2 pl-3">
                {mark.quote} · p. {mark.page}
                <p>{mark.note}</p>
              </blockquote>
            ))}
          </aside>
        )}
      </div>
    </section>
  );
};
