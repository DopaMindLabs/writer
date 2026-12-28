import { useUI, DEFAULT_PDF_READER_PREF } from '@/core/state/ui';
import { FilesIcon, IconButton, PanelRightIcon } from '@dopamindlabs/writer-ui';

interface PdfReaderToggleProps {
  mediaId: string;
  label: string;
  testId: string;
  /** Which per-document boolean this toggles. */
  field: 'thumbs' | 'railHidden';
  /** `railHidden` reads inverted: pressed means the rail is shown. */
  invert?: boolean;
}

/**
 * A topbar toggle bound to one per-document reader preference. Self-contained —
 * it reads and writes the store for its media id — so the screen just drops it in
 * the Topbar's leading/trailing slot.
 */
export const PdfReaderToggle = ({
  mediaId,
  label,
  testId,
  field,
  invert = false,
}: PdfReaderToggleProps) => {
  const value = useUI(
    (s) => (s.pdfReaderPrefs[mediaId] ?? DEFAULT_PDF_READER_PREF)[field],
  );
  const setPdfReaderPref = useUI((s) => s.setPdfReaderPref);

  return (
    <IconButton
      icon={field === 'thumbs' ? FilesIcon : PanelRightIcon}
      label={label}
      data-testid={testId}
      active={invert ? !value : value}
      onClick={() => {
        setPdfReaderPref(
          mediaId,
          field === 'thumbs' ? { thumbs: !value } : { railHidden: !value },
        );
      }}
    />
  );
};
