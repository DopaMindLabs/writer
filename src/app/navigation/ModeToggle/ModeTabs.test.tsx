import { renderWithProviders } from '@/shared/testing/test-utils';
import { ModeTabs } from './ModeTabs';

describe('ModeTabs', () => {
  it('renders write/read/split/space tabs with active state', () => {
    const { container } = renderWithProviders(
      <ModeTabs mode="write" spaceId="s1" docId="d1" />,
      { initialEntries: ['/s/s1/d/d1'] },
    );
    expect(container).toMatchSnapshot();
  });

  it('hides per-doc tabs when docId is null', () => {
    const { container } = renderWithProviders(
      <ModeTabs mode="dump" spaceId="s1" docId={null} />,
      { initialEntries: ['/s/s1/brain-space'] },
    );
    expect(container).toMatchSnapshot();
  });

  it('renders icon-only tabs with tooltips in focus mode', () => {
    const { container } = renderWithProviders(
      <ModeTabs mode="focus" spaceId="s1" docId="d1" />,
      { initialEntries: ['/s/s1/d/d1?focus=1'] },
    );
    expect(container).toMatchSnapshot();
  });
});
