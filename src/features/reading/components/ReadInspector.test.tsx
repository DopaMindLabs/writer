import { sampleDoc, seedBasicSpace } from '@/shared/testing/fixtures/fixtures';
import { renderWithProviders, screen } from '@/shared/testing/test-utils';
import { useUI } from '@/core/state/ui';
import { ReadInspector } from './ReadInspector';

describe('ReadInspector', () => {
  it.each([
    { doc: undefined, inspectorMode: 'expanded', citationsDrawerOpen: false },
    { doc: sampleDoc, inspectorMode: 'none', citationsDrawerOpen: false },
    { doc: sampleDoc, inspectorMode: 'icons', citationsDrawerOpen: true },
    { doc: sampleDoc, inspectorMode: 'expanded', citationsDrawerOpen: true },
  ] as const)('leaves the reading area clear in $inspectorMode mode when hidden', (props) => {
    renderWithProviders(<ReadInspector {...props} />);
    expect(screen.queryByTestId('doc-inspector')).not.toBeInTheDocument();
    expect(screen.queryByTestId('doc-inspector-icons')).not.toBeInTheDocument();
  });

  it('omits history from the icon rail', () => {
    renderWithProviders(
      <ReadInspector doc={sampleDoc} inspectorMode="icons" citationsDrawerOpen={false} />,
    );
    expect(screen.getByTestId('doc-inspector-icons-info')).toBeInTheDocument();
    expect(screen.queryByTestId('doc-inspector-icons-history')).not.toBeInTheDocument();
  });

  it('shows status as text and omits the history tab in the expanded panel', async () => {
    await seedBasicSpace();
    useUI.getState().setInspectorSection('info');
    renderWithProviders(
      <ReadInspector doc={sampleDoc} inspectorMode="expanded" citationsDrawerOpen={false} />,
    );
    expect(await screen.findByTestId('inspector-row-status')).toHaveTextContent(/draft/i);
    expect(screen.queryByTestId('inspector-status')).not.toBeInTheDocument();
    expect(screen.queryByTestId('doc-inspector-tab-history')).not.toBeInTheDocument();
  });
});
