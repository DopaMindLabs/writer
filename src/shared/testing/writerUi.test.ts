import { globSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button as DirectButton } from '@dopamindlabs/writer-ui/Button';
import { Button, IconButton, RestoreIcon, QrScanInput, SearchableMenuList } from '@dopamindlabs/writer-ui';
import { QrScanInput as Scanner } from '@dopamindlabs/writer-ui/QrScanInput';
import { SearchableMenuList as Menu } from '@dopamindlabs/writer-ui/SearchableMenuList';

describe('Writer UI package', () => {
  it('lets a keyboard user activate the labelled restore action', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(createElement(IconButton, { icon: RestoreIcon, label: 'Restore revision', onClick }));
    const restore = screen.getByRole('button', { name: 'Restore revision' });
    expect(restore.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    await user.tab();
    expect(restore).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('keeps icon artwork out of Writer snapshots', () => {
    const files = globSync('src/**/*.snap');
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const markup = readFileSync(file, 'utf8');
      expect(markup, file).not.toMatch(/<svg\b[^>]*class="lucide\b[^>]*>\s*<(?:path|circle|line|rect|polygon|polyline|ellipse)\b/);
    }
  });

  it('supplies the web and desktop launcher assets from the installed package', () => {
    const resolve = createRequire(import.meta.url).resolve;
    for (const file of ['favicon.svg', 'icon.svg', 'icon-maskable.svg', 'icon-monochrome.svg',
      'apple-touch-icon.png', 'pwa-192.png', 'pwa-512.png', 'pwa-maskable-512.png']) {
      expect(readFileSync(resolve(`@dopamindlabs/writer-ui/icons/web/monogram-${file}`)).length).toBeGreaterThan(0);
    }
    for (const file of ['monogram.icns', 'monogram.png']) {
      expect(readFileSync(resolve(`@dopamindlabs/writer-ui/icons/desktop/${file}`)).length).toBeGreaterThan(0);
    }
  });

  it('tracks Writer UI develop and locks installs to a resolved commit', () => {
    const manifest: unknown = JSON.parse(readFileSync('package.json', 'utf8'));
    const lock: unknown = JSON.parse(readFileSync('package-lock.json', 'utf8'));
    const name = '@dopamindlabs/writer-ui';
    const spec = 'git+https://github.com/DopaMindLabs/writer-ui.git#develop';
    expect(manifest).toMatchObject({ dependencies: { [name]: spec } });
    expect(manifest).not.toHaveProperty('dependencies.lucide-react');
    const resolved: unknown = expect.stringMatching(
      /^git\+(?:https:\/\/|ssh:\/\/git@)github\.com\/DopaMindLabs\/writer-ui\.git#[a-f0-9]{40}$/,
    );
    expect(lock).toMatchObject({
      packages: {
        '': { dependencies: { [name]: spec } },
        [`node_modules/${name}`]: { resolved },
      },
    });
  });

  it('resolves flat and nested public entries to the same components', () => {
    expect(DirectButton).toBe(Button);
    expect(Scanner).toBe(QrScanInput);
    expect(Menu).toBe(SearchableMenuList);
  });
});
