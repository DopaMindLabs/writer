import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { invariant } from '@/shared/utils/invariant';
import { BookOpenIcon, BrainIcon, cn, Columns2Icon, PencilIcon } from '@dopamindlabs/writer-ui';
import { routes } from '@/app/routes/routes';
import type { Mode, DocumentTabKey, ModeTabDefinition } from './ModeToggle.types';
import { TabLink } from '@dopamindlabs/writer-ui/TabLink';

interface ModeTabsProps {
  mode: Mode;
  spaceId: string;
  docId: string | null;
  fallbackDocId?: string | null;
}

type DocumentRouteBuilder = (spaceId: string, docId: string) => string;

const PER_DOC_BUILDERS: Record<DocumentTabKey, DocumentRouteBuilder> = {
  write: routes.docWrite,
  read: routes.docRead,
  split: routes.docSplit,
};

const TABS: ModeTabDefinition[] = [
  { key: 'write', icon: PencilIcon, labelKey: 'modeToggle.write', perDoc: true },
  { key: 'read', icon: BookOpenIcon, labelKey: 'modeToggle.read', perDoc: true },
  { key: 'split', icon: Columns2Icon, labelKey: 'modeToggle.split', perDoc: true },
  { key: 'dump', icon: BrainIcon, labelKey: 'modeToggle.space', perDoc: false },
];

interface BuildTabHrefArgs {
  tab: ModeTabDefinition;
  spaceId: string;
  effectiveDocId: string | null;
  focusParam: string | null;
  withParam: string | null;
}

const buildTabHref = ({
  tab,
  spaceId,
  effectiveDocId,
  focusParam,
  withParam,
}: BuildTabHrefArgs): string => {
  const params = new URLSearchParams();
  if (focusParam) params.set('focus', focusParam);
  if (tab.key === 'split' && withParam) params.set('with', withParam);
  const qs = params.toString();
  if (tab.perDoc) {
    invariant(effectiveDocId, 'per-doc tab requires a doc id');
    return `${PER_DOC_BUILDERS[tab.key](spaceId, effectiveDocId)}${qs ? `?${qs}` : ''}`;
  }
  return `${routes.brainSpace(spaceId)}${focusParam ? '?focus=' + focusParam : ''}`;
};

export const ModeTabs = ({ mode, spaceId, docId, fallbackDocId }: ModeTabsProps) => {
  const { t } = useTranslation('chrome');
  const [searchParams] = useSearchParams();
  const focusParam = searchParams.get('focus');
  const isFocus = focusParam === '1';
  const withParam = searchParams.get('with');
  const effectiveDocId = docId ?? fallbackDocId ?? null;

  return (
    <nav
      className={cn(
        'inline-flex items-center font-sans text-[12px]',
        isFocus ? 'gap-1' : 'gap-4',
      )}
    >
      {TABS.map((tab) => {
        if (tab.perDoc && !effectiveDocId) return null;
        const active =
          tab.key === mode || (mode === 'focus' && tab.key === 'write');
        const to = buildTabHref({ tab, spaceId, effectiveDocId, focusParam, withParam });
        return (
          <TabLink
            key={tab.key}
            icon={tab.icon}
            desktopOnly={tab.key === 'split'}
            to={to}
            active={active}
            compact={isFocus}
            label={t(tab.labelKey)}
          />
        );
      })}
    </nav>
  );
};
