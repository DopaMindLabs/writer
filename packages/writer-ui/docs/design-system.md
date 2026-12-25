# Writer UI design system

Use Storybook to review each control in context. Set the theme in the toolbar and use the accessibility panel when changing a component. Writer keeps its own [screen layouts and product conventions](https://github.com/DopaMindLabs/writer/blob/ac9b944c42e71a5c1af3b19960a9ecb9b953956f/docs/design-system.md).

## Foundations

[Token values](../styles/tokens.css) and [Tailwind mappings](../styles/theme.css) are shared by the standalone build and Writer. The compiled `/styles.css` entry includes both. Use `/tokens.css` alone for access to the variables without component utilities.

| Role | Guidance |
| --- | --- |
| Surfaces and text | Use `paper` and `paper-2` for surfaces, `ink` for primary copy and `ink-2` for secondary text. Reserve lighter tones for low-emphasis details. |
| Structure | Use square corners and one-pixel `rule` or `rule-s` dividers. Reserve overlay shadows and scrims for floating surfaces. |
| Feedback | Pair each of `success`, `info`, `warning` and `danger` with its background, a label and a meaningful symbol. Each role has three steps: text, `-base` for icons and borders, and `-bg` for the tint. The error status uses the danger palette. |
| Content | Reserve `hl-*` for annotations and `presence-*` for collaborator indicators. |
| Type | Geist for controls and captions, Source Serif 4 for prose and editorial headings, Geist Mono for code and file names only. The host can load those fonts or use the system fallbacks. |
| Captions | Labels, dates, counts and shortcuts are Geist 12 px in `ink-3`, in sentence case, with no added letter-spacing. |

Set `data-theme` on the document element so menus, dialogs and tooltips mounted outside the app root inherit the selected palette. The default is `light`. The other values are `dark`, `hc-light` and `hc-dark`. Applications own theme selection and persistence. To customise a palette, override the semantic variables on the same element after loading the stylesheet. The component utilities use CSS layers and omit a page-wide reset. The controls assume the host has one: load Tailwind's `preflight.css`, as Writer and this Storybook do, or an equivalent that clears list, button and fieldset styles and sets a line height of 1.5.

## Controls and keyboard behaviour

- Use a primary button for the main action. Choose a secondary or ghost button for supporting actions. Give every icon-only button an accessible name. Keep a visible focus indicator and check disabled states.
- Pair every field with a label. Use a fieldset and legend for related choices. Provide a visible error message and connect it to the field.
- Give dialogs a title and description. Put focus on the first useful control, support Escape to dismiss, and return focus to the trigger. Keep the trigger mounted until focus returns.
- Use menus for actions and popovers for small panels. Test arrow keys and dismissal. Tooltip content supplements the control's accessible name.
- Respect the system motion preference. The host can explicitly set `data-motion="reduced"` or `data-motion="full"` on the document element. Check reduced motion and keyboard operation under each theme.

## Host inputs

The application supplies translated labels, navigation destinations and any domain data. Keep application stores, persistence and device configuration in the host.

- `QrCode` requires `value`, `label` and an `encode` function. The `QrEncoder` contract accepts the text and an object containing `ecc`, and returns SVG `viewBox` and `path` strings. Provide `unencodableLabel` for values beyond the encoder's limits.
- `QrScanInput` accepts a `scanner` implementing [QrScanner](../src/QrScanInput/QrScanner.ts), `onScan` and labels. The host supplies the decoder and any WASM assets.
- `LanguagePicker` receives the host's available languages and selection handler. The host applies and stores the preference.
