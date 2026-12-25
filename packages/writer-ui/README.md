# Writer UI

`@dopamindlabs/writer-ui` is a private React 19 component library. It owns the shared controls, design tokens, theme styles, interaction tests and Storybook. [Design system](docs/design-system.md) covers the visual and accessibility conventions. The [export map](package.json) lists the public entry points.

## Develop the library

Writer UI is a local npm package in `packages/writer-ui/`. From the Writer repository
root, use Node 24 and npm.

```sh
npm ci
npm run storybook -w @dopamindlabs/writer-ui
```

Storybook serves the component catalogue on port 6006. Run `npm run check -w @dopamindlabs/writer-ui`
to lint, type-check, run unit and package tests, and build Storybook. Run
`npm run build -w @dopamindlabs/writer-ui` to produce ESM, TypeScript declarations
and the compiled stylesheet in `packages/writer-ui/dist/`.

## Develop alongside Writer

Run `npm run dev` from the repository root. Writer reads the package's public
`writer-source` entries through Vite aliases and TypeScript export conditions.
The app builds its Tailwind CSS from the package's tokens, theme mappings and
components. Editing a component requires no separate build, link or publishing step.

## Use the built library

With the package available to a React 19 project, load the compiled stylesheet once in the application entry. The stylesheet includes its own utility rules. The host can override the default fonts and variables.

```tsx
import '@dopamindlabs/writer-ui/styles.css';
import { Button } from '@dopamindlabs/writer-ui/Button';
import {
  Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger,
} from '@dopamindlabs/writer-ui/dialog';

export function Details() {
  return (
    <Dialog>
      <DialogTrigger asChild><Button>Details</Button></DialogTrigger>
      <DialogContent>
        <DialogTitle>Project details</DialogTitle>
        <DialogDescription>Review the current project.</DialogDescription>
      </DialogContent>
    </Dialog>
  );
}
```

The root entry also exports common controls. Import icons, drag and drop, recipes and the router-aware Link through their respective subpaths. Only `@dopamindlabs/writer-ui/Link` needs the optional React Router DOM 7 peer and a router for internal navigation. Use `TooltipProvider` from the `/tooltip` entry for tooltips.

## Contribute

Keep each component, its tests and its stories together in `src/`. Use relative ESM imports with a `.js` extension inside the package. Add a public subpath in `package.json` with its local `writer-source` entry and built `types` and `default` entries. Add shared exports to `src/index.ts` where appropriate. Keep optional dependencies outside that root entry.

## Origin and licence

Extracted from [DopaMindLabs/writer at ac9b944](https://github.com/DopaMindLabs/writer/tree/ac9b944c42e71a5c1af3b19960a9ecb9b953956f/packages/writer-ui) on `refactor/extract-writer-ui`. The library also incorporates the shared themes from `src/index.css`, mappings from `tailwind.config.ts` and DOM test helpers from Writer. See [LICENSE](LICENSE) for copyright and PolyForm Noncommercial 1.0.0 terms.
