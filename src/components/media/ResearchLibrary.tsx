import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { useTranslation } from 'react-i18next';
import { expireRemoval, removePaper, restorePaper, type Paper } from '@dopamindlabs/writer-pdf/library';
import { projectMarks } from '@dopamindlabs/writer-pdf/zotero';
import { ZoteroBrowser, useConnection, useTask } from '@dopamindlabs/writer-pdf/zotero-ui';
import { db } from '@/db/db';
import { deleteMediaCascade } from '@/lib/media';
import { useFileDownload } from '@/lib/fileDownloadContext';
import type { ResearchList } from '@/hooks/useResearchList';
import { research, saveLink } from '@/lib/media/research';
import { citePaper, importHandOff } from '@/lib/media/handOff';
import { routes } from '@/lib/routes';
import type { MediaItem } from '@/db/schema';

interface Props {
  spaceId: string;
  list: ResearchList;
  open: (id: string) => void;
}
const change = (id: string, fn: (p: Paper) => Paper) => research.change(id, (s) => ({ ...s, paper: fn(s.paper) }));
const restore = async (id: string) => {
  if (await db.media.get(id)) await db.media.update(id, { removedAt: undefined });
  else await change(id, restorePaper);
};
const Undo = ({ id, close }: { id: string; close: () => void }) => {
  const [hover, pause] = useState(false);
  const [focus, hold] = useState(false);
  const remaining = useRef(10000);
  useEffect(() => {
    if (hover || focus) return;
    const start = Date.now();
    const timer = setTimeout(close, remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - start;
    };
  }, [close, hover, focus]);
  return (
    <div
      role="status"
      onMouseEnter={() => {
        pause(true);
      }}
      onMouseLeave={() => {
        pause(false);
      }}
      onFocus={() => {
        hold(true);
      }}
      onBlur={() => {
        hold(false);
      }}
    >
      Removed from this space. Zotero files are unchanged.
      <button
        onClick={() => {
          void restore(id).then(close);
        }}
      >
        Undo
      </button>
    </div>
  );
};
const LocalRecovery = ({ item }: { item: MediaItem }) => {
  const download = useFileDownload();
  return (
    <div>
      {item.name}
      <button
        onClick={() => {
          void restore(item.id);
        }}
      >
        Put back
      </button>
      <button
        onClick={() => {
          void download(item.blob, item.name);
        }}
      >
        Download PDF
      </button>
      <button
        onClick={() => {
          if (window.confirm('Permanently delete ' + item.name + ' and its marks from Writer?'))
            void deleteMediaCascade(item.id);
        }}
      >
        Delete for good
      </button>
    </div>
  );
};
const Removed = ({ local, papers, open }: { local: MediaItem[]; papers: Paper[]; open: Props['open'] }) => {
  const removed = papers.filter((p) => p.state === 'removed');
  const archived = papers.filter((p) => p.state === 'archived');
  return (
    <>
      {!!(local.length + removed.length) && (
        <details>
          <summary>Recently removed ({local.length + removed.length})</summary>
          {local.map((item) => (
            <LocalRecovery key={item.id} item={item} />
          ))}
          {removed.map((p) => (
            <div key={p.id}>
              {p.title}
              <button
                onClick={() => {
                  void restore(p.id);
                }}
              >
                Put back
              </button>
            </div>
          ))}
        </details>
      )}
      {!!archived.length && (
        <details>
          <summary>Archived highlights and notes</summary>
          {archived.map((p) => (
            <div key={p.id}>
              <button
                onClick={() => {
                  open(p.id);
                }}
              >
                {p.title}
              </button>
              <button
                onClick={() => {
                  void restore(p.id);
                }}
              >
                Relink
              </button>
            </div>
          ))}
        </details>
      )}
    </>
  );
};
const sweep = async (spaceId: string) => {
  const days = Number(localStorage.getItem('keep-removed-pdfs') ?? 30);
  const retention = days === 90 || days === 7 ? days : 30;
  const now = Date.now();
  for (const item of await db.media.where({ spaceId }).toArray()) {
    if (item.removedAt && now - item.removedAt >= retention * 86400000) await deleteMediaCascade(item.id);
  }
  for (const { paper } of await db.research.where({ spaceId }).toArray()) {
    if (paper.state === 'removed' && expireRemoval(paper, now, retention) !== paper)
      await change(paper.id, (p) => expireRemoval(p, now, retention) ?? p);
  }
};
const useTrash = (spaceId: string) => {
  const [id, show] = useState('');
  useEffect(() => {
    const clean = () => {
      void sweep(spaceId);
    };
    const listener = (e: Event) => {
      if (!(e instanceof CustomEvent)) return;
      const detail: unknown = e.detail;
      if (
        detail &&
        typeof detail === 'object' &&
        'spaceId' in detail &&
        detail.spaceId === spaceId &&
        'id' in detail &&
        typeof detail.id === 'string'
      )
        show(detail.id);
    };
    window.addEventListener('writer:remove-pdf', listener);
    clean();
    const timer = setInterval(clean, 3600000);
    return () => {
      clearInterval(timer);
      window.removeEventListener('writer:remove-pdf', listener);
    };
  }, [spaceId]);
  const local = useLiveQuery(
    async () => (await db.media.where({ spaceId }).toArray()).filter((m) => m.removedAt),
    [spaceId],
    [],
  );
  return { local, show, id };
};
const LinkedRow = ({ paper: p, open, show }: { paper: Paper; open: Props['open']; show: (id: string) => void }) => {
  const { run, busy, error } = useTask();
  const navigate = useNavigate();
  const spaceId = p.scope;
  return (
    <>
      <div key={p.id} className="flex flex-wrap items-center gap-2 border-b border-rule">
        <button
          onClick={() => {
            open(p.id);
          }}
        >
          {p.title}
        </button>
        <span>
          Zotero · {p.state === 'missing' ? 'PDF unavailable' : String(projectMarks(p, []).length) + ' marks'}
        </span>
        {p.source.kind === 'zotero' && p.source.itemKey && (
          <button
            disabled={busy}
            onClick={() => {
              run(async () => {
                await citePaper(p);
                void navigate(routes.citations(spaceId));
              });
            }}
          >
            Add to Citations
          </button>
        )}
        <button
          disabled={busy}
          onClick={() => {
            run(async () => {
              await change(p.id, removePaper);
              show(p.id);
            });
          }}
        >
          Remove from this space
        </button>
      </div>

      {error && <p role="alert">{error}</p>}
    </>
  );
};
export const ResearchLibrary = ({ spaceId, list, open }: Props) => {
  const { client } = useConnection(research);
  const { run, error } = useTask();
  const { t } = useTranslation('screens');
  const navigate = useNavigate();
  const [browse, showBrowser] = useState(false);
  const { local, show, id } = useTrash(spaceId);
  const { papers, active } = list;
  const select = async (p: Paper) => {
    await saveLink(p);
    showBrowser(false);
  };
  const add = async (file: File) => {
    const doc = await importHandOff(spaceId, file);
    void navigate(routes.docWrite(spaceId, doc.id));
  };
  return (
    <section aria-label="Zotero" className="zotero">
      {client ? (
        <button
          onClick={() => {
            showBrowser(!browse);
          }}
        >
          {t('settings.tabs.zotero')}
        </button>
      ) : (
        <Link to={routes.settings('zotero')}>Zotero settings</Link>
      )}
      <label className="cursor-pointer">
        Import Writer PDF notes
        <input
          type="file"
          accept=".json"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) run(() => add(file));
            e.target.value = '';
          }}
        />
      </label>
      {client && browse && <ZoteroBrowser client={client} scope={spaceId} papers={papers} onLink={select} />}
      {active.map((p) => (
        <LinkedRow key={p.id} paper={p} open={open} show={show} />
      ))}
      <Removed {...{ local, papers, open }} />
      {id && (
        <Undo
          key={id}
          id={id}
          close={() => {
            show('');
          }}
        />
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
};
