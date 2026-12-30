import { renderWithProviders, screen } from '@/shared/testing/test-utils';
import { GeneralPlaceholder } from './global/GeneralPlaceholder';
import { AppearancePlaceholder } from './global/AppearancePlaceholder';
import { TypographyPlaceholder } from './global/TypographyPlaceholder';
import { ShortcutsPlaceholder } from './global/ShortcutsPlaceholder';
import { TemplatesPlaceholder } from './global/TemplatesPlaceholder';
import { PalettesPlaceholder } from './global/PalettesPlaceholder';
import { CitationsPlaceholder } from './global/CitationsPlaceholder';
import { AnnotationPlaceholder } from './global/AnnotationPlaceholder';
import { ExportPlaceholder } from './global/ExportPlaceholder';
import { DataPlaceholder } from './global/DataPlaceholder';
import { BackupsPlaceholder } from './global/BackupsPlaceholder';
import * as platform from '@dopamindlabs/writer-ui/platform';

const COMPONENTS = {
  GeneralPlaceholder,
  AppearancePlaceholder,
  TypographyPlaceholder,
  ShortcutsPlaceholder,
  TemplatesPlaceholder,
  PalettesPlaceholder,
  CitationsPlaceholder,
  AnnotationPlaceholder,
  ExportPlaceholder,
  DataPlaceholder,
  BackupsPlaceholder,
};

describe('GlobalSettingsPlaceholders', () => {
  it.each(Object.entries(COMPONENTS))('renders %s without crashing', (_name, Component) => {
    const { container } = renderWithProviders(<Component />);
    expect(container.firstChild).not.toBeNull();
    expect(container.textContent.length).toBeGreaterThan(0);
  });

  describe('shortcut chords', () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('shows Ctrl chords off Apple platforms instead of a fixed ⌘ glyph', () => {
      vi.spyOn(platform, 'isApplePlatform').mockReturnValue(false);
      renderWithProviders(<ShortcutsPlaceholder />);
      expect(screen.getByText('Ctrl+,')).toBeInTheDocument();
      expect(screen.getByText('Ctrl+K')).toBeInTheDocument();
      expect(screen.getByText('Ctrl+1')).toBeInTheDocument();
      expect(screen.queryByText(/⌘/)).not.toBeInTheDocument();
    });

    it('shows the Command glyphs on Apple platforms', () => {
      vi.spyOn(platform, 'isApplePlatform').mockReturnValue(true);
      renderWithProviders(<ShortcutsPlaceholder />);
      expect(screen.getByText('⌘,')).toBeInTheDocument();
      expect(screen.getByText('⌘B')).toBeInTheDocument();
    });

    it('names the running platform\'s modifier in the keyboard hints setting', () => {
      vi.spyOn(platform, 'isApplePlatform').mockReturnValue(false);
      renderWithProviders(<GeneralPlaceholder />);
      expect(screen.getByText('Display Ctrl-key shortcuts in tooltips and the corner of buttons.'))
        .toBeInTheDocument();
      expect(screen.queryByText(/⌘/)).not.toBeInTheDocument();
    });

    it('names the Command key in the keyboard hints setting on Apple platforms', () => {
      vi.spyOn(platform, 'isApplePlatform').mockReturnValue(true);
      renderWithProviders(<GeneralPlaceholder />);
      expect(screen.getByText('Display ⌘-key shortcuts in tooltips and the corner of buttons.'))
        .toBeInTheDocument();
    });

    it('keeps non-chord hints such as markdown prefixes literal', () => {
      vi.spyOn(platform, 'isApplePlatform').mockReturnValue(false);
      renderWithProviders(<ShortcutsPlaceholder />);
      expect(screen.getByText('# →')).toBeInTheDocument();
      expect(screen.getByText('## →')).toBeInTheDocument();
    });
  });

  describe('snapshot', () => {
    it('should match the snapshot of every global placeholder panel', () => {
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
