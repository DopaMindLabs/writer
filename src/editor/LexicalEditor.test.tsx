import { describe, it, expect } from 'vitest';
import { createRef } from 'react';
import { renderWithProviders, screen } from '@/shared/testing/test-utils';
import type { Profile } from '@/core/profile/profile';
import { collabStore } from '@/core/collaboration/collabStore';
import { makeProviderFactory } from '@/core/collaboration/yjs/makeProviderFactory';
import { LexicalEditor } from './LexicalEditor';

const PROFILE: Profile = {
  authorId: 'a1',
  displayName: 'Ada',
  presenceHue: 'presence-1',
};

describe('LexicalEditor collaborative mount', () => {
  it('mounts the collaborative editor and renders the document body', async () => {
    const providerFactory = makeProviderFactory(collabStore, PROFILE, 'tab-1');
    const ref = createRef<HTMLDivElement>();

    renderWithProviders(
      <div ref={ref}>
        <LexicalEditor
          docId="doc-1"
          providerFactory={providerFactory}
          username={PROFILE.displayName}
          cursorColor={`var(--${PROFILE.presenceHue})`}
          cursorsContainerRef={ref}
          onChange={() => Promise.resolve()}
          mode="write"
          font="sans"
          size="base"
          sizeScale={1}
          followA11y
        />
      </div>,
    );

    const body = await screen.findByTestId('document-body');
    expect(body).toBeInTheDocument();
    expect(body.closest('[data-editor-font]')).toHaveAttribute('data-editor-font', 'sans');
  });
});
