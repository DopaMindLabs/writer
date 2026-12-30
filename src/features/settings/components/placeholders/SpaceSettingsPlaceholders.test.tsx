import { renderWithProviders } from '@/shared/testing/test-utils';
import { SpaceTemplatePlaceholder } from './space/SpaceTemplatePlaceholder';
import { SpacePalettePlaceholder } from './space/SpacePalettePlaceholder';
import { SpaceSharingPlaceholder } from './space/SpaceSharingPlaceholder';
import { SpaceMembersPlaceholder } from './space/SpaceMembersPlaceholder';
import { SpaceExportPlaceholder } from './space/SpaceExportPlaceholder';

const COMPONENTS = {
  SpaceTemplatePlaceholder,
  SpacePalettePlaceholder,
  SpaceSharingPlaceholder,
  SpaceMembersPlaceholder,
  SpaceExportPlaceholder,
};

describe('SpaceSettingsPlaceholders', () => {
  it.each(Object.entries(COMPONENTS))('renders %s without crashing', (_name, Component) => {
    const { container } = renderWithProviders(<Component />);
    expect(container.firstChild).not.toBeNull();
    expect(container.textContent.length).toBeGreaterThan(0);
  });

  describe('snapshot', () => {
    it('should match the snapshot of every per-space placeholder panel', () => {
      const { container } = renderWithProviders(
        <div>
          {Object.entries(COMPONENTS).map(([name, Component]) => (
            <Component key={name} />
          ))}
        </div>,
      );
      expect(container).toMatchSnapshot();
    });
  });
});
