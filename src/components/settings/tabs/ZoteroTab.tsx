import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ZoteroSettings } from '@dopamindlabs/writer-pdf/zotero-ui';
import { research } from '@/lib/media/research';
import './zotero.css';

const broker = String(import.meta.env.VITE_ZOTERO_BROKER ?? location.origin + '/api/zotero');
export const ZoteroTab = () => {
  const { t } = useTranslation('screens');
  const [days, choose] = useState(localStorage.getItem('keep-removed-pdfs') ?? '30');
  return (
    <section>
      <ZoteroSettings controller={research} endpoint={broker} />
      <label className="zotero">
        {t('settings.zotero.retention')}
        <select
          value={days}
          onChange={(event) => {
            localStorage.setItem('keep-removed-pdfs', event.target.value);
            choose(event.target.value);
          }}
        >
          {[7, 30, 90].map((n) => (
            <option key={n} value={n}>
              {t('settings.zotero.days', { count: n })}
            </option>
          ))}
        </select>
      </label>
      <p>{t('settings.zotero.retentionHint')}</p>
    </section>
  );
};
