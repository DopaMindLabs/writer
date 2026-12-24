# writer-ui

A private npm workspace for the [Writer design system](../../docs/design-system.md).
The [package export map](./package.json) lists the public subpaths. Each points to
TypeScript source, so the web app, desktop app and Storybook use the same components
without a separate build.

```tsx
import { Button } from 'writer-ui/Button';
import { Dialog, DialogTrigger } from 'writer-ui/dialog';
import { TypographyP } from 'writer-ui/typography';
```

Use `writer-ui/icons` for Lucide icons, `writer-ui/dnd` for drag and drop and
`writer-ui/cn` to merge Tailwind classes. Use `writer-ui/dialog-parts` when a
custom drawer needs unstyled dialog parts.

## Host requirements

- Provide React 19, React DOM 19 and React Router 7. Internal links need a router.
  Wrap surfaces that use tooltips in `TooltipProvider` from `writer-ui/tooltip`.
- Include this workspace's `src` in Tailwind's content sources. Writer defines
  its tokens in [src/index.css](../../src/index.css) and maps them in
  [tailwind.config.ts](../../tailwind.config.ts).
- Pass language choices and translated labels as props. Supply a scanner from
  `writer-qr/scan` to `QrScanInput`. Writer configures its local WASM asset in
  [appQrScanner.ts](../../src/lib/qr/appQrScanner.ts).

## Development

Add primitives with their tests and stories in `src`. Use relative imports
inside the package. Expose the public entry in `package.json` and update the
design system catalogue. From the repository root, run the following checks.

```sh
npm run typecheck -w writer-ui
npm test -w writer-ui
npm run build-storybook
```
