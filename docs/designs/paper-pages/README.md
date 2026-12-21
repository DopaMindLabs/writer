# Paper pages in a notebook: design mockups

Static design mockups for handwritten paper pages inside a Writer notebook. They are
designs only: nothing here is app code, and none of it is built yet.

Open [`index.html`](./index.html) in a browser to see every board on one page, or open a
single board file. The PNGs in [`previews/`](./previews/) show the same boards on GitHub.

## Scope

- A blank page sits beside photo import in a notebook. The page is unbounded and starts
  blank, with optional ruled or grid guides that never appear in an export.
- Pen, textured pencil and see-through highlighter, each with its own colour, width and
  opacity.
- Whole-stroke eraser, lasso selection, move, delete, and undo/redo by gesture.
- One-finger pan, pinch zoom, Fit writing and 100%. Finger writing is optional, and pen
  contact suppresses stray touches.
- Read-only viewing, light, dark and high-contrast themes, editable JSON export, and PNG
  or SVG export.
- Handwritten equations stay as handwriting. There is no AI and no handwriting recognition.
- Folders inside a notebook, one level deep. Pages that are not in a folder are listed
  below the folders under Pages, new pages go into the open folder, and deleting a folder
  keeps its pages.
- One page strip, the same with or without folders, which can be shown or hidden.

## Boards

| Board | File | Size |
|---|---|---|
| A · Paper page in a notebook (desktop) | [`a-notebook-desktop.html`](./a-notebook-desktop.html) | 1440 × 880 |
| B · Tool settings, guides and input | [`b-tool-settings.html`](./b-tool-settings.html) | 440 × 688 |
| C · Lasso selection | [`c-lasso-selection.html`](./c-lasso-selection.html) | 700 × 560 |
| D · Save states, read-only, page menu | [`d-save-states.html`](./d-save-states.html) | 680 × 670 |
| E · Dark and high contrast | [`e-dark-and-high-contrast.html`](./e-dark-and-high-contrast.html) | 420 × 560 |
| F · Split with manuscript | [`f-split-with-manuscript.html`](./f-split-with-manuscript.html) | 1440 × 640 |
| G · Tablet and pen | [`g-tablet-and-pen.html`](./g-tablet-and-pen.html) | 840 × 640 |
| H · Folders in a notebook (desktop) | [`h-folders-desktop.html`](./h-folders-desktop.html) | 1440 × 880 |
| I · Folder actions | [`i-folder-actions.html`](./i-folder-actions.html) | 980 × 624 |
| J · Thumbnails hidden (desktop) | [`j-thumbnails-hidden.html`](./j-thumbnails-hidden.html) | 1440 × 880 |

### A · Paper page in a notebook (desktop)

![Paper page in a notebook on desktop](./previews/a-notebook-desktop.png)

Choose photos, Take photo and Blank page are icon buttons in the page row, named by a tooltip
and an accessible name. They replace the separate button row the app has today. The page arrows
are small borderless chevrons.

The page row holds page controls only: thumbnails and arrows on the left, adding pages and the
page menu on the right. Writing tools sit in one floating bar at the bottom, the same bar on
every board: pen, pencil, highlighter, eraser, lasso, then colour, then undo and redo. The
colour square shows the current tool's colour and opens its settings (board B). Zoom has
minus, plus and Fit writing; pressing the percentage goes back to 100%. Panning is by scroll,
one finger or holding Space, so it has no button.

### B · Tool settings, guides and input

![Tool settings, guides and input](./previews/b-tool-settings.png)

Pen, pencil and highlighter each keep their own colour, width and opacity. Guides open from
the page menu (board D). With Write with finger off, one finger pans and only a pen writes.

### C · Lasso selection

![Lasso selection](./previews/c-lasso-selection.png)

Drag the selection to move it. Arrow keys nudge it, Delete removes it and Escape clears it.

### D · Save states, read-only, page menu

![Save states, read-only view and page menu](./previews/d-save-states.png)

### E · Dark and high contrast

![Dark and high-contrast themes](./previews/e-dark-and-high-contrast.png)

### F · Split with manuscript

![Paper page split with the manuscript](./previews/f-split-with-manuscript.png)

### G · Tablet and pen

![Tablet with pen](./previews/g-tablet-and-pen.png)

The pen writes, one finger pans, and a pinch zooms. A two-finger tap undoes and a three-finger
tap redoes. A palm resting while the pen is down leaves no mark.

### H · Folders in a notebook (desktop)

![Notebook pages grouped into folders](./previews/h-folders-desktop.png)

The page strip keeps the layout it has without folders (board A): 208 px wide, two columns,
with New folder and Pages always there. Folders appear above them. Page numbers restart in
each folder, and the page row names the folder you are in. The app's strip is 96 px wide with
one column today.

### I · Folder actions

![New folder, folder menu, move a page, drag pages, delete a folder, small screen](./previews/i-folder-actions.png)

Moving a page works from the page menu as well as by dragging. Shift-click picks several pages
to drag. `+` and `⋮` on a folder show on hover, and always on touch screens.

### J · Thumbnails hidden (desktop)

![Notebook with the page strip hidden](./previews/j-thumbnails-hidden.png)

The button before the page arrows shows or hides the strip. It uses the same `Files` icon and
“Page thumbnails” label as the PDF reader. With the strip hidden, the page row still names
the folder and page, and the arrows still work.

## Design-system gaps

The boards follow [`docs/design-system.md`](../../design-system.md), including the status
palette in §5.1 and the caption style in §1.4. Four things they need are written up there as proposals:

- **Pen colours** (§7.7). The boards use the proposed `--pen-1 … --pen-4` tokens,
  whose values copy the presence hues for each theme.
- **Dark-theme highlight tints** (§7.4). The `hl-*` tokens only change in the
  high-contrast themes today.
- **A slider** (§4.11). Width is one smooth control on a track that tapers from thin to
  thick, and there is no `Slider` primitive yet. Opacity keeps `ChipGroup` steps.

- **A nested row** (§6.2a). Folders open and close with the subsection row from the Design
  System page, which the app does not have yet.

The status palette has light-theme values only, so board E keeps the greens the app ships
today for dark and high contrast.

## Notes on the files

- Each board loads Source Serif 4 and Geist from Google Fonts, plus Caveat to stand in for
  handwriting. Captions are Geist 12 px in sentence case (§1.4), which the app has not picked
  up yet. The app itself bundles its fonts with `@fontsource`.
- Token values are copied into each file as CSS variables, so the boards open without
  the app. `src/index.css` stays the source of truth for tokens, except the status colours:
  the boards use the newer §5.1 values, which the app has not picked up yet.
