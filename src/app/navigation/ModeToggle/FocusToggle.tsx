import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCallback, useEffect } from 'react';
import { routes } from '@/app/routes/routes';
import type { Mode } from './ModeToggle.types';
import { FocusToggleLink } from './FocusToggleLink';

interface FocusToggleProps {
  mode: Mode;
  spaceId: string;
  docId: string | null;
}

const toggledFocusQs = (searchParams: URLSearchParams, focused: boolean): string => {
  const next = new URLSearchParams(searchParams);
  if (focused) {
    next.delete('focus');
  } else {
    next.set('focus', '1');
  }
  return next.toString();
};

export const FocusToggle = ({ mode, spaceId, docId }: FocusToggleProps) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const focused = searchParams.get('focus') === '1' || mode === 'focus';

  const basePathFor = useCallback(
    (m: Mode): string | null => {
      if (m === 'dump') return routes.brainSpace(spaceId);
      if (!docId) return null;
      if (m === 'split') return routes.docSplit(spaceId, docId);
      return routes.docWrite(spaceId, docId);
    },
    [spaceId, docId],
  );

  useEffect(() => {
    if (mode === 'read') return;
    const base = basePathFor(mode);
    if (!base) return;
    const onKey = (e: KeyboardEvent) => {
      const isMod = e.metaKey || e.ctrlKey;
      if (!isMod || e.key !== '\\') return;
      e.preventDefault();
      const qs = toggledFocusQs(searchParams, focused);
      void navigate(`${base}${qs ? `?${qs}` : ''}`);
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); };
  }, [mode, basePathFor, navigate, searchParams, focused]);

  if (mode === 'read') return null;
  const base = basePathFor(mode);
  if (!base) return null;

  const qs = toggledFocusQs(searchParams, focused);
  const to = `${base}${qs ? `?${qs}` : ''}`;

  return <FocusToggleLink to={to} focused={focused} />;
};
