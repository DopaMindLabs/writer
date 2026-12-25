import { useTranslation } from 'react-i18next';
import { updateDocTypography } from '@/features/documents/services';
import type { Doc } from '@/core/database/schema';
import { Button } from '@dopamindlabs/writer-ui/Button';
import type { EditorFont, EditorSize } from '@/editor/theme/editorTypography';
import { useUI } from '@/core/state/ui';
import { FontRow } from './EditorTypographyControl/FontRow';
import { SizeRow } from './EditorTypographyControl/SizeRow';

interface EditorTypographyControlProps {
  doc: Doc;
  readOnly?: boolean;
}

export const EditorTypographyControl = ({
  doc,
  readOnly = false,
}: EditorTypographyControlProps) => {
  const { t } = useTranslation('chrome');
  const globalFont = useUI((s) => s.editorFont);
  const globalSize = useUI((s) => s.editorSize);
  const hasOverride =
    doc.editorFont !== undefined || doc.editorSize !== undefined;

  if (readOnly) return null;

  const handleFont = (font: EditorFont): void => {
    void updateDocTypography(doc.id, { editorFont: font });
  };
  const handleSize = (size: EditorSize): void => {
    void updateDocTypography(doc.id, { editorSize: size });
  };

  return (
    <div data-testid="inspector-typography" className="mt-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[9px] uppercase tracking-wider text-ink-4">
          {t('inspector.typography.title')}
        </span>
        {hasOverride && (
          <Button
            kind="ghost"
            size="sm"
            onClick={() => {
              void updateDocTypography(doc.id, { editorFont: undefined, editorSize: undefined });
            }}
            data-testid="inspector-typography-reset"
          >
            {t('inspector.typography.useDefault')}
          </Button>
        )}
      </div>
      <FontRow doc={doc} globalFont={globalFont} onSelect={handleFont} />
      <SizeRow doc={doc} globalSize={globalSize} onSelect={handleSize} />
    </div>
  );
};
