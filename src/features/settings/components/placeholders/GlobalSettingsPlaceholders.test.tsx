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
import { setTestPlatform } from '@/shared/testing/setTestPlatform';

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
    it('shows Ctrl chords off Apple platforms instead of a fixed ⌘ glyph', () => {
      setTestPlatform('Windows');
      renderWithProviders(<ShortcutsPlaceholder />);
      expect(screen.getByText('Ctrl+,')).toBeInTheDocument();
      expect(screen.getByText('Ctrl+K')).toBeInTheDocument();
      expect(screen.getByText('Ctrl+1')).toBeInTheDocument();
      expect(screen.queryByText(/⌘/)).not.toBeInTheDocument();
    });

    it('shows the Command glyphs on Apple platforms', () => {
      setTestPlatform('macOS');
      renderWithProviders(<ShortcutsPlaceholder />);
      expect(screen.getByText('⌘,')).toBeInTheDocument();
      expect(screen.getByText('⌘B')).toBeInTheDocument();
    });

    it('names the running platform\'s modifier in the keyboard hints setting', () => {
      setTestPlatform('Windows');
      renderWithProviders(<GeneralPlaceholder />);
      expect(screen.getByText('Display Ctrl-key shortcuts in tooltips and the corner of buttons.'))
        .toBeInTheDocument();
      expect(screen.queryByText(/⌘/)).not.toBeInTheDocument();
    });

    it('names the Command key in the keyboard hints setting on Apple platforms', () => {
      setTestPlatform('macOS');
      renderWithProviders(<GeneralPlaceholder />);
      expect(screen.getByText('Display ⌘-key shortcuts in tooltips and the corner of buttons.'))
        .toBeInTheDocument();
    });

    it('keeps non-chord hints such as markdown prefixes literal', () => {
      setTestPlatform('Windows');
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
