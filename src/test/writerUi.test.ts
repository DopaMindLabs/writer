import { realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Button as DirectButton } from '@dopamindlabs/writer-ui/Button';
import { Button, QrScanInput, SearchableMenuList } from '@dopamindlabs/writer-ui';
import { QrScanInput as Scanner } from '@dopamindlabs/writer-ui/QrScanInput';
import { SearchableMenuList as Menu } from '@dopamindlabs/writer-ui/SearchableMenuList';

describe('local Writer UI aliases', () => {
  it('installs the UI workspace from this Writer checkout', () => {
    expect(realpathSync('node_modules/@dopamindlabs/writer-ui')).toBe(
      resolve('packages/writer-ui'),
    );
  });

  it('resolves flat and nested public entries to the same components', () => {
    expect(DirectButton).toBe(Button);
    expect(Scanner).toBe(QrScanInput);
    expect(Menu).toBe(SearchableMenuList);
  });
});
