import * as Y from 'yjs';
import type { Provider } from '@lexical/yjs';
import type { Profile } from '@/core/profile/profile';
import type { CollabStore, PresenceState } from '@/core/collaboration/types';
import { createBroadcastChannelTransport } from '@/core/collaboration/transport/createBroadcastChannelTransport';
import { createYjsProvider } from './createYjsProvider';

/** The factory shape the Lexical `CollaborationPlugin` calls per document. */
export type ProviderFactory = (
  id: string,
  yjsDocMap: Map<string, Y.Doc>,
) => Provider;

const toPresence = (profile: Profile, tabId: string): PresenceState => ({
  authorId: profile.authorId,
  name: profile.displayName,
  hue: profile.presenceHue,
  tabId,
});

/**
 * Build the `providerFactory` the Lexical CollaborationPlugin calls per
 * document: one Yjs provider over a same-browser BroadcastChannel transport,
 * backed by the shared collab store and this device's identity.
 */
export const makeProviderFactory =
  (store: CollabStore, profile: Profile, tabId: string): ProviderFactory =>
  (id, yjsDocMap): Provider => {
    let ydoc = yjsDocMap.get(id);
    if (!ydoc) {
      ydoc = new Y.Doc();
      yjsDocMap.set(id, ydoc);
    }
    return createYjsProvider({
      docId: id,
      ydoc,
      store,
      transports: [createBroadcastChannelTransport(id)],
      local: toPresence(profile, tabId),
    });
  };
