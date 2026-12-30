# Paper app: design mockups

Static design mockups for Paper, a standalone drawing app that Writer can also use as a
plugin. They are designs only: nothing here is app code. The app is built in
[writer-paper](https://github.com/DopaMindLabs/writer-paper).

Open [`index.html`](./index.html) in a browser to see every board on one page, or open a
single file in [`boards/`](./boards/). The PNGs in [`previews/`](./previews/) show the same
boards on GitHub. Links between boards work. Drawing and paper switching work only in the
original design, not in these copies.

![Main drawing screen on desktop](./previews/a-drawing.png)

![Drawing on a tablet](./previews/r1-tablet-drawing.png)

## Decisions

- One panel is open at a time, with at most two bars at the bottom of the screen.
- Size and opacity are one button beside Colour. It opens a menu with a real stroke and two flat sliders.
- The Minimal layout has four buttons and a page that fills the window. Hidden buttons sit at the top of the More menu.
- Every layout has the same three levels: buttons on screen, the panel a button opens, and the More menu. A layout only chooses
  which buttons are on screen and where a tool's menu opens. The rest wait at the top of More, as
  icons with names.
- The menu of a tool joins the tools as one box and opens towards the drawing. It has a soft shadow and no
  border. Settings of one choice, such as Round corners for Rectangle, open under its row. Bars and every other pop-up keep a thin grey border.
  Minimal shows only size and opacity for its pen.
- A tool picked from More joins the bar until another tool is chosen.
- Paper pages inside Writer can use the same Minimal layout. Page buttons wait in the page menu.
- Desktop and phone keep the tools at the bottom. Tablets keep them in one column on the left.
- A Drawing hand setting mirrors any layout for left-handed use.
- Every button, menu and bar can be moved, hidden or reordered, and layouts can be saved.
- Blank, dots, grid and ruled are a paper setting that can change at any time, not templates.
  Line spacing scales with zoom and canvas size. New canvases start blank.
- Search starts in the box on the left and shows its results in the gallery.
- Dragging a layer opens a gap where it will land. Move, in the layer menu, does the same without dragging.
- Save as element opens inside the Layers panel, not in a window. On phones Layers sits above the tools and the drawing stays in view.
- One click in the gallery opens details beside the list, the eye or Space opens quick view, and Open opens the canvas.
- Deleting moves canvases and elements to a bin. It clears after 30 days, and the number of days is a setting.
- Buttons follow the Lorem ipsum design system: one black button, an outline for an icon with words, an
  underline for words only. An icon on its own never has a box.
- Handwriting and freehand notes stay as drawn. There is no AI and no handwriting recognition.
- Traced pictures are left out of exports unless the person turns that off.
- The 3D stack is for a later version. Its boards are marked "(later)", and
  no other board offers it.
- Saving is silent: no "Saved" on any board. One notice covers failures and Undo.
- A window closes with its X and changes nothing. No Cancel, no Done.
- Settings is a full page on every device, as in Writer. On tablets and phones other large windows are pages too.
- Guides, Adjust, Layers, Tags and More open in one side column, so no panel covers the drawing.
- No words or letters in icons. Back, Full screen, row menus and failure notices use Writer's icons.
- Tidy shapes, which snaps a rough circle into a clean one, is kept and off by default.

## Boards

### Canvas and tools

| Board | Open | Picture | Size |
|---|---|---|---|
| A · Drawing | [HTML](./boards/a-drawing.html) | [PNG](./previews/a-drawing.png) | 1440 × 880 |
| A2 · Size and opacity | [HTML](./boards/a2-size-and-opacity.html) | [PNG](./previews/a2-size-and-opacity.png) | 1440 × 880 |
| A3 · A change could not be saved | [HTML](./boards/a3-a-change-could-not-be-saved.html) | [PNG](./previews/a3-a-change-could-not-be-saved.png) | 1440 × 880 |
| I · Select and transform | [HTML](./boards/i-select-and-transform.html) | [PNG](./previews/i-select-and-transform.png) | 1440 × 880 |
| K · Perspective and rulers | [HTML](./boards/k-perspective-and-rulers.html) | [PNG](./previews/k-perspective-and-rulers.png) | 1440 × 880 |
| J · Symmetry | [HTML](./boards/j-symmetry.html) | [PNG](./previews/j-symmetry.png) | 1440 × 880 |
| P · Full screen, dark | [HTML](./boards/p-full-screen-dark.html) | [PNG](./previews/p-full-screen-dark.png) | 1440 × 880 |
| Q · Inside Writer | [HTML](./boards/q-inside-writer.html) | [PNG](./previews/q-inside-writer.png) | 1440 × 880 |
| M · Menu of each tool | [HTML](./boards/m-menu-of-each-tool.html) | [PNG](./previews/m-menu-of-each-tool.png) | 1144 × 1100 |

### Gallery and search

| Board | Open | Picture | Size |
|---|---|---|---|
| B · Gallery | [HTML](./boards/b-gallery.html) | [PNG](./previews/b-gallery.png) | 1440 × 880 |
| U1 · Gallery, one tag | [HTML](./boards/u1-gallery-one-tag.html) | [PNG](./previews/u1-gallery-one-tag.png) | 1440 × 880 |
| U2 · Tag several at once | [HTML](./boards/u2-tag-several-at-once.html) | [PNG](./previews/u2-tag-several-at-once.png) | 1440 × 880 |
| U4 · Canvas deleted, with a way back | [HTML](./boards/u4-canvas-deleted-with-a-way-back.html) | [PNG](./previews/u4-canvas-deleted-with-a-way-back.png) | 1440 × 880 |
| U3 · Tags on a canvas | [HTML](./boards/u3-tags-on-a-canvas.html) | [PNG](./previews/u3-tags-on-a-canvas.png) | 1440 × 880 |
| W4 · Find a tool, inside the More menu | [HTML](./boards/w4-find-a-tool-inside-the-more-menu.html) | [PNG](./previews/w4-find-a-tool-inside-the-more-menu.png) | 1440 × 880 |
| W1 · Search, box chosen | [HTML](./boards/w1-search-box-chosen.html) | [PNG](./previews/w1-search-box-chosen.png) | 1440 × 880 |
| W2 · Search, results in the gallery | [HTML](./boards/w2-search-results-in-the-gallery.html) | [PNG](./previews/w2-search-results-in-the-gallery.png) | 1440 × 880 |
| W3 · Find by look, no typing | [HTML](./boards/w3-find-by-look-no-typing.html) | [PNG](./previews/w3-find-by-look-no-typing.png) | 1440 × 880 |
| W5 · Search, misspelt | [HTML](./boards/w5-search-misspelt.html) | [PNG](./previews/w5-search-misspelt.png) | 1440 × 880 |

### Gallery details and bin

| Board | Open | Picture | Size |
|---|---|---|---|
| AA1 · Gallery as a list, details open | [HTML](./boards/aa1-gallery-as-a-list-details-open.html) | [PNG](./previews/aa1-gallery-as-a-list-details-open.png) | 1440 × 880 |
| AA2 · Quick view of a canvas | [HTML](./boards/aa2-quick-view-of-a-canvas.html) | [PNG](./previews/aa2-quick-view-of-a-canvas.png) | 1440 × 880 |
| AA5 · Gallery as pictures, details open | [HTML](./boards/aa5-gallery-as-pictures-details-open.html) | [PNG](./previews/aa5-gallery-as-pictures-details-open.png) | 1440 × 880 |
| AA3 · Elements as a list, details open | [HTML](./boards/aa3-elements-as-a-list-details-open.html) | [PNG](./previews/aa3-elements-as-a-list-details-open.png) | 1440 × 880 |
| AA4 · Quick view of an element | [HTML](./boards/aa4-quick-view-of-an-element.html) | [PNG](./previews/aa4-quick-view-of-an-element.png) | 1440 × 880 |
| AA6 · Bin | [HTML](./boards/aa6-bin.html) | [PNG](./previews/aa6-bin.png) | 1440 × 880 |
| AA7 · Empty the bin, asks first | [HTML](./boards/aa7-empty-the-bin-asks-first.html) | [PNG](./previews/aa7-empty-the-bin-asks-first.png) | 1440 × 880 |
| AA8 · Settings, storage, days in the bin | [HTML](./boards/aa8-settings-storage-days-in-the-bin.html) | [PNG](./previews/aa8-settings-storage-days-in-the-bin.png) | 1440 × 880 |
| R40 · Tablet, gallery as a list, details open | [HTML](./boards/r40-tablet-gallery-as-a-list-details-open.html) | [PNG](./previews/r40-tablet-gallery-as-a-list-details-open.png) | 1194 × 834 |
| R41 · Tablet, quick view of a canvas | [HTML](./boards/r41-tablet-quick-view-of-a-canvas.html) | [PNG](./previews/r41-tablet-quick-view-of-a-canvas.png) | 1194 × 834 |
| R42 · Tablet, elements as a list, details open | [HTML](./boards/r42-tablet-elements-as-a-list-details-open.html) | [PNG](./previews/r42-tablet-elements-as-a-list-details-open.png) | 1194 × 834 |
| R43 · Tablet, quick view of an element | [HTML](./boards/r43-tablet-quick-view-of-an-element.html) | [PNG](./previews/r43-tablet-quick-view-of-an-element.png) | 1194 × 834 |
| R44 · Tablet upright, details under the list | [HTML](./boards/r44-tablet-upright-details-under-the-list.html) | [PNG](./previews/r44-tablet-upright-details-under-the-list.png) | 834 × 1194 |
| R45 · Tablet, bin | [HTML](./boards/r45-tablet-bin.html) | [PNG](./previews/r45-tablet-bin.png) | 1194 × 834 |
| R46 · Tablet, settings, days in the bin | [HTML](./boards/r46-tablet-settings-days-in-the-bin.html) | [PNG](./previews/r46-tablet-settings-days-in-the-bin.png) | 1194 × 834 |
| S41 · Phone, albums, tags and bin | [HTML](./boards/s41-phone-albums-tags-and-bin.html) | [PNG](./previews/s41-phone-albums-tags-and-bin.png) | 390 × 844 |
| S33 · Phone, gallery as a list | [HTML](./boards/s33-phone-gallery-as-a-list.html) | [PNG](./previews/s33-phone-gallery-as-a-list.png) | 390 × 844 |
| S34 · Phone, canvas details | [HTML](./boards/s34-phone-canvas-details.html) | [PNG](./previews/s34-phone-canvas-details.png) | 390 × 844 |
| S35 · Phone, quick view of a canvas | [HTML](./boards/s35-phone-quick-view-of-a-canvas.html) | [PNG](./previews/s35-phone-quick-view-of-a-canvas.png) | 390 × 844 |
| S36 · Phone, elements as a list | [HTML](./boards/s36-phone-elements-as-a-list.html) | [PNG](./previews/s36-phone-elements-as-a-list.png) | 390 × 844 |
| S37 · Phone, element details | [HTML](./boards/s37-phone-element-details.html) | [PNG](./previews/s37-phone-element-details.png) | 390 × 844 |
| S38 · Phone, quick view of an element | [HTML](./boards/s38-phone-quick-view-of-an-element.html) | [PNG](./previews/s38-phone-quick-view-of-an-element.png) | 390 × 844 |
| S39 · Phone, bin | [HTML](./boards/s39-phone-bin.html) | [PNG](./previews/s39-phone-bin.png) | 390 × 844 |
| S40 · Phone, settings, days in the bin | [HTML](./boards/s40-phone-settings-days-in-the-bin.html) | [PNG](./previews/s40-phone-settings-days-in-the-bin.png) | 390 × 844 |

### Starting and paper

| Board | Open | Picture | Size |
|---|---|---|---|
| X1 · First open, draw straight away | [HTML](./boards/x1-first-open-draw-straight-away.html) | [PNG](./previews/x1-first-open-draw-straight-away.png) | 1440 × 880 |
| X2 · New canvas, opens with a squiggle | [HTML](./boards/x2-new-canvas-opens-with-a-squiggle.html) | [PNG](./previews/x2-new-canvas-opens-with-a-squiggle.png) | 1440 × 880 |
| X3 · Same squiggle, five minutes later | [HTML](./boards/x3-same-squiggle-five-minutes-later.html) | [PNG](./previews/x3-same-squiggle-five-minutes-later.png) | 1440 × 880 |
| X4 · Warm up | [HTML](./boards/x4-warm-up.html) | [PNG](./previews/x4-warm-up.png) | 1440 × 880 |
| C · New canvas | [HTML](./boards/c-new-canvas.html) | [PNG](./previews/c-new-canvas.png) | 820 × 660 |
| X5 · Templates | [HTML](./boards/x5-templates.html) | [PNG](./previews/x5-templates.png) | 1080 × 806 |
| X6 · Paper, switched while drawing | [HTML](./boards/x6-paper-switched-while-drawing.html) | [PNG](./previews/x6-paper-switched-while-drawing.png) | 1440 × 880 |
| X7 · Zoomed in, paper scales with drawing | [HTML](./boards/x7-zoomed-in-paper-scales-with-drawing.html) | [PNG](./previews/x7-zoomed-in-paper-scales-with-drawing.png) | 1440 × 880 |
| X8 · Settings, canvas | [HTML](./boards/x8-settings-canvas.html) | [PNG](./previews/x8-settings-canvas.png) | 1440 × 880 |

### Brushes and colour

| Board | Open | Picture | Size |
|---|---|---|---|
| D · Brushes | [HTML](./boards/d-brushes.html) | [PNG](./previews/d-brushes.png) | 1440 × 880 |
| E1 · Brush editor, shape | [HTML](./boards/e1-brush-editor-shape.html) | [PNG](./previews/e1-brush-editor-shape.png) | 900 × 600 |
| E2 · Brush editor, texture | [HTML](./boards/e2-brush-editor-texture.html) | [PNG](./previews/e2-brush-editor-texture.png) | 900 × 600 |
| E3 · Brush editor, pen | [HTML](./boards/e3-brush-editor-pen.html) | [PNG](./previews/e3-brush-editor-pen.png) | 900 × 600 |
| E4 · Brush editor, variation | [HTML](./boards/e4-brush-editor-variation.html) | [PNG](./previews/e4-brush-editor-variation.png) | 900 × 600 |
| F1 · Colour, wheel | [HTML](./boards/f1-colour-wheel.html) | [PNG](./previews/f1-colour-wheel.png) | 328 × 480 |
| F2 · Colour, sliders | [HTML](./boards/f2-colour-sliders.html) | [PNG](./previews/f2-colour-sliders.png) | 328 × 480 |
| F3 · Colour, harmony | [HTML](./boards/f3-colour-harmony.html) | [PNG](./previews/f3-colour-harmony.png) | 328 × 480 |
| F4 · Colour, palettes | [HTML](./boards/f4-colour-palettes.html) | [PNG](./previews/f4-colour-palettes.png) | 328 × 480 |
| F5 · Palette library | [HTML](./boards/f5-palette-library.html) | [PNG](./previews/f5-palette-library.png) | 1080 × 744 |
| F6 · New palette | [HTML](./boards/f6-new-palette.html) | [PNG](./previews/f6-new-palette.png) | 560 × 744 |

### Layers and elements

| Board | Open | Picture | Size |
|---|---|---|---|
| G · Layers | [HTML](./boards/g-layers.html) | [PNG](./previews/g-layers.png) | 1440 × 880 |
| G2 · Layers, dragging one into a group | [HTML](./boards/g2-layers-dragging-one-into-a-group.html) | [PNG](./previews/g2-layers-dragging-one-into-a-group.png) | 1440 × 880 |
| G3 · Layers, several chosen | [HTML](./boards/g3-layers-several-chosen.html) | [PNG](./previews/g3-layers-several-chosen.png) | 1440 × 880 |
| Y1 · Save layers as an element | [HTML](./boards/y1-save-layers-as-an-element.html) | [PNG](./previews/y1-save-layers-as-an-element.png) | 1440 × 880 |
| Y2 · Elements beside the canvas | [HTML](./boards/y2-elements-beside-the-canvas.html) | [PNG](./previews/y2-elements-beside-the-canvas.png) | 1440 × 880 |
| Y3 · Elements library | [HTML](./boards/y3-elements-library.html) | [PNG](./previews/y3-elements-library.png) | 1440 × 880 |
| H · Adjust colour | [HTML](./boards/h-adjust-colour.html) | [PNG](./previews/h-adjust-colour.png) | 1440 × 880 |
| Y4 · Export chosen layers | [HTML](./boards/y4-export-chosen-layers.html) | [PNG](./previews/y4-export-chosen-layers.png) | 760 × 552 |
| N · Export | [HTML](./boards/n-export.html) | [PNG](./previews/n-export.png) | 760 × 552 |
| N2 · Export, not enough space | [HTML](./boards/n2-export-not-enough-space.html) | [PNG](./previews/n2-export-not-enough-space.png) | 760 × 552 |
| S43 · Phone, layers | [HTML](./boards/s43-phone-layers.html) | [PNG](./previews/s43-phone-layers.png) | 390 × 844 |
| S44 · Phone, menu of a layer | [HTML](./boards/s44-phone-menu-of-a-layer.html) | [PNG](./previews/s44-phone-menu-of-a-layer.png) | 390 × 844 |
| S45 · Phone, save as element | [HTML](./boards/s45-phone-save-as-element.html) | [PNG](./previews/s45-phone-save-as-element.png) | 390 × 844 |

### Trace and annotate

| Board | Open | Picture | Size |
|---|---|---|---|
| T1 · Add picture | [HTML](./boards/t1-add-picture.html) | [PNG](./previews/t1-add-picture.png) | 820 × 640 |
| T2 · Trace over a picture | [HTML](./boards/t2-trace-over-a-picture.html) | [PNG](./previews/t2-trace-over-a-picture.png) | 1440 × 880 |
| T3 · Annotate a picture | [HTML](./boards/t3-annotate-a-picture.html) | [PNG](./previews/t3-annotate-a-picture.png) | 1440 × 880 |
| T4 · Annotate by hand | [HTML](./boards/t4-annotate-by-hand.html) | [PNG](./previews/t4-annotate-by-hand.png) | 1440 × 880 |

### Flipbook, 3D stack (later)

| Board | Open | Picture | Size |
|---|---|---|---|
| L · Flipbook | [HTML](./boards/l-flipbook.html) | [PNG](./previews/l-flipbook.png) | 1440 × 880 |
| Z1 · Stack, draw one slice (later) | [HTML](./boards/z1-stack-draw-one-slice-later.html) | [PNG](./previews/z1-stack-draw-one-slice-later.png) | 1440 × 880 |
| Z2 · Stack, tilted (later) | [HTML](./boards/z2-stack-tilted-later.html) | [PNG](./previews/z2-stack-tilted-later.png) | 1440 × 880 |
| Z3 · Stack, cut open at one slice (later) | [HTML](./boards/z3-stack-cut-open-at-one-slice-later.html) | [PNG](./previews/z3-stack-cut-open-at-one-slice-later.png) | 1440 × 880 |
| Z4 · Export a stack (later) | [HTML](./boards/z4-export-a-stack-later.html) | [PNG](./previews/z4-export-a-stack-later.png) | 760 × 600 |

### Focus

| Board | Open | Picture | Size |
|---|---|---|---|
| V1 · Start focus | [HTML](./boards/v1-start-focus.html) | [PNG](./previews/v1-start-focus.png) | 520 × 480 |
| V2 · Focus on | [HTML](./boards/v2-focus-on.html) | [PNG](./previews/v2-focus-on.png) | 1440 × 880 |
| V3 · Focus, time is up | [HTML](./boards/v3-focus-time-is-up.html) | [PNG](./previews/v3-focus-time-is-up.png) | 1440 × 880 |

### Buttons and layouts

| Board | Open | Picture | Size |
|---|---|---|---|
| O · Settings, pen and touch | [HTML](./boards/o-settings-pen-and-touch.html) | [PNG](./previews/o-settings-pen-and-touch.png) | 1440 × 880 |
| O2 · Settings, buttons | [HTML](./boards/o2-settings-buttons.html) | [PNG](./previews/o2-settings-buttons.png) | 1440 × 880 |
| O3 · Settings, quick menu | [HTML](./boards/o3-settings-quick-menu.html) | [PNG](./previews/o3-settings-quick-menu.png) | 1440 × 880 |
| O4 · Settings, layer menu | [HTML](./boards/o4-settings-layer-menu.html) | [PNG](./previews/o4-settings-layer-menu.png) | 1440 × 880 |
| O5 · Arrange buttons | [HTML](./boards/o5-arrange-buttons.html) | [PNG](./previews/o5-arrange-buttons.png) | 1440 × 880 |
| O6 · More menu | [HTML](./boards/o6-more-menu.html) | [PNG](./previews/o6-more-menu.png) | 1440 × 880 |
| O7 · Settings, layouts | [HTML](./boards/o7-settings-layouts.html) | [PNG](./previews/o7-settings-layouts.png) | 1440 × 880 |
| O8 · Painting layout in use | [HTML](./boards/o8-painting-layout-in-use.html) | [PNG](./previews/o8-painting-layout-in-use.png) | 1440 × 880 |
| O10 · Minimal layout in use | [HTML](./boards/o10-minimal-layout-in-use.html) | [PNG](./previews/o10-minimal-layout-in-use.png) | 1440 × 880 |
| O9 · Left hand, sides swapped | [HTML](./boards/o9-left-hand-sides-swapped.html) | [PNG](./previews/o9-left-hand-sides-swapped.png) | 1440 × 880 |

### Menu levels

| Board | Open | Picture | Size |
|---|---|---|---|
| O11 · Menu levels, computer and tablet | [HTML](./boards/o11-menu-levels-computer-and-tablet.html) | [PNG](./previews/o11-menu-levels-computer-and-tablet.png) | 1440 × 1000 |
| O12 · Menu levels, phone | [HTML](./boards/o12-menu-levels-phone.html) | [PNG](./previews/o12-menu-levels-phone.png) | 1440 × 1010 |
| O13 · Minimal, More menu | [HTML](./boards/o13-minimal-more-menu.html) | [PNG](./previews/o13-minimal-more-menu.png) | 1440 × 880 |
| O14 · Sketching layout in use | [HTML](./boards/o14-sketching-layout-in-use.html) | [PNG](./previews/o14-sketching-layout-in-use.png) | 1440 × 880 |
| O15 · Sketching, More menu | [HTML](./boards/o15-sketching-more-menu.html) | [PNG](./previews/o15-sketching-more-menu.png) | 1440 × 880 |
| O16 · Painting, More menu | [HTML](./boards/o16-painting-more-menu.html) | [PNG](./previews/o16-painting-more-menu.png) | 1440 × 880 |
| O17 · Diagrams, Shapes open | [HTML](./boards/o17-diagrams-shapes-open.html) | [PNG](./previews/o17-diagrams-shapes-open.png) | 1440 × 880 |
| O18 · Sketching, Brush open | [HTML](./boards/o18-sketching-brush-open.html) | [PNG](./previews/o18-sketching-brush-open.png) | 1440 × 880 |
| O20 · Painting, Brush open | [HTML](./boards/o20-painting-brush-open.html) | [PNG](./previews/o20-painting-brush-open.png) | 1440 × 880 |
| O21 · Minimal, Pen open | [HTML](./boards/o21-minimal-pen-open.html) | [PNG](./previews/o21-minimal-pen-open.png) | 1440 × 880 |
| O19 · Minimal, Shapes picked from More | [HTML](./boards/o19-minimal-shapes-picked-from-more.html) | [PNG](./previews/o19-minimal-shapes-picked-from-more.png) | 1440 × 880 |
| O22 · Settings of each shape | [HTML](./boards/o22-settings-of-each-shape.html) | [PNG](./previews/o22-settings-of-each-shape.png) | 784 × 1010 |
| R35 · Tablet, Sketching, More menu | [HTML](./boards/r35-tablet-sketching-more-menu.html) | [PNG](./previews/r35-tablet-sketching-more-menu.png) | 1194 × 834 |
| R36 · Tablet, Painting, More menu | [HTML](./boards/r36-tablet-painting-more-menu.html) | [PNG](./previews/r36-tablet-painting-more-menu.png) | 1194 × 834 |
| R37 · Tablet, Diagrams, Shapes open | [HTML](./boards/r37-tablet-diagrams-shapes-open.html) | [PNG](./previews/r37-tablet-diagrams-shapes-open.png) | 1194 × 834 |
| S26 · Phone, Minimal, More menu | [HTML](./boards/s26-phone-minimal-more-menu.html) | [PNG](./previews/s26-phone-minimal-more-menu.png) | 390 × 844 |
| S27 · Phone, Sketching layout | [HTML](./boards/s27-phone-sketching-layout.html) | [PNG](./previews/s27-phone-sketching-layout.png) | 390 × 844 |
| S28 · Phone, Sketching, More menu | [HTML](./boards/s28-phone-sketching-more-menu.html) | [PNG](./previews/s28-phone-sketching-more-menu.png) | 390 × 844 |
| S29 · Phone, Painting layout | [HTML](./boards/s29-phone-painting-layout.html) | [PNG](./previews/s29-phone-painting-layout.png) | 390 × 844 |
| S30 · Phone, Painting, More menu | [HTML](./boards/s30-phone-painting-more-menu.html) | [PNG](./previews/s30-phone-painting-more-menu.png) | 390 × 844 |
| S31 · Phone, Diagrams layout | [HTML](./boards/s31-phone-diagrams-layout.html) | [PNG](./previews/s31-phone-diagrams-layout.png) | 390 × 844 |
| S42 · Phone, Diagrams, Shapes open | [HTML](./boards/s42-phone-diagrams-shapes-open.html) | [PNG](./previews/s42-phone-diagrams-shapes-open.png) | 390 × 844 |
| S32 · Phone, Diagrams, More tools open | [HTML](./boards/s32-phone-diagrams-more-tools-open.html) | [PNG](./previews/s32-phone-diagrams-more-tools-open.png) | 390 × 844 |
| Q2 · Inside Writer, Minimal | [HTML](./boards/q2-inside-writer-minimal.html) | [PNG](./previews/q2-inside-writer-minimal.png) | 1440 × 880 |
| Q3 · Inside Writer, Minimal, More menu | [HTML](./boards/q3-inside-writer-minimal-more-menu.html) | [PNG](./previews/q3-inside-writer-minimal-more-menu.png) | 1440 × 880 |

### Tablet

| Board | Open | Picture | Size |
|---|---|---|---|
| R1 · Tablet, drawing | [HTML](./boards/r1-tablet-drawing.html) | [PNG](./previews/r1-tablet-drawing.png) | 1194 × 834 |
| R2 · Tablet, gallery | [HTML](./boards/r2-tablet-gallery.html) | [PNG](./previews/r2-tablet-gallery.png) | 1194 × 834 |
| R3 · Tablet, layers | [HTML](./boards/r3-tablet-layers.html) | [PNG](./previews/r3-tablet-layers.png) | 1194 × 834 |
| R4 · Tablet, brushes | [HTML](./boards/r4-tablet-brushes.html) | [PNG](./previews/r4-tablet-brushes.png) | 1194 × 834 |
| R5 · Tablet, colour palettes | [HTML](./boards/r5-tablet-colour-palettes.html) | [PNG](./previews/r5-tablet-colour-palettes.png) | 1194 × 834 |
| R6 · Tablet, trace | [HTML](./boards/r6-tablet-trace.html) | [PNG](./previews/r6-tablet-trace.png) | 1194 × 834 |
| R7 · Tablet, annotate | [HTML](./boards/r7-tablet-annotate.html) | [PNG](./previews/r7-tablet-annotate.png) | 1194 × 834 |
| R11 · Tablet, annotate by hand | [HTML](./boards/r11-tablet-annotate-by-hand.html) | [PNG](./previews/r11-tablet-annotate-by-hand.png) | 1194 × 834 |
| R8 · Tablet, settings, layouts | [HTML](./boards/r8-tablet-settings-layouts.html) | [PNG](./previews/r8-tablet-settings-layouts.png) | 1194 × 834 |
| R9 · Tablet, focus on | [HTML](./boards/r9-tablet-focus-on.html) | [PNG](./previews/r9-tablet-focus-on.png) | 1194 × 834 |
| R12 · Tablet, search | [HTML](./boards/r12-tablet-search.html) | [PNG](./previews/r12-tablet-search.png) | 1194 × 834 |
| R13 · Tablet, new canvas | [HTML](./boards/r13-tablet-new-canvas.html) | [PNG](./previews/r13-tablet-new-canvas.png) | 1194 × 834 |
| R14 · Tablet, elements | [HTML](./boards/r14-tablet-elements.html) | [PNG](./previews/r14-tablet-elements.png) | 1194 × 834 |
| R15 · Tablet, stack (later) | [HTML](./boards/r15-tablet-stack-later.html) | [PNG](./previews/r15-tablet-stack-later.png) | 1194 × 834 |
| R16 · Tablet, first open | [HTML](./boards/r16-tablet-first-open.html) | [PNG](./previews/r16-tablet-first-open.png) | 1194 × 834 |
| R17 · Tablet, paper | [HTML](./boards/r17-tablet-paper.html) | [PNG](./previews/r17-tablet-paper.png) | 1194 × 834 |
| R18 · Tablet, more menu | [HTML](./boards/r18-tablet-more-menu.html) | [PNG](./previews/r18-tablet-more-menu.png) | 1194 × 834 |
| R10 · Tablet, upright | [HTML](./boards/r10-tablet-upright.html) | [PNG](./previews/r10-tablet-upright.png) | 834 × 1194 |
| R19 · Tablet, size and opacity | [HTML](./boards/r19-tablet-size-and-opacity.html) | [PNG](./previews/r19-tablet-size-and-opacity.png) | 1194 × 834 |
| R20 · Tablet, Minimal layout | [HTML](./boards/r20-tablet-minimal-layout.html) | [PNG](./previews/r20-tablet-minimal-layout.png) | 1194 × 834 |
| R21 · Tablet, Minimal, Pen open | [HTML](./boards/r21-tablet-minimal-pen-open.html) | [PNG](./previews/r21-tablet-minimal-pen-open.png) | 1194 × 834 |
| R22 · Tablet, Minimal, More menu | [HTML](./boards/r22-tablet-minimal-more-menu.html) | [PNG](./previews/r22-tablet-minimal-more-menu.png) | 1194 × 834 |
| R23 · Tablet, a change could not be saved | [HTML](./boards/r23-tablet-a-change-could-not-be-saved.html) | [PNG](./previews/r23-tablet-a-change-could-not-be-saved.png) | 1194 × 834 |
| R24 · Tablet, settings, canvas | [HTML](./boards/r24-tablet-settings-canvas.html) | [PNG](./previews/r24-tablet-settings-canvas.png) | 1194 × 834 |
| R25 · Tablet, settings, buttons | [HTML](./boards/r25-tablet-settings-buttons.html) | [PNG](./previews/r25-tablet-settings-buttons.png) | 1194 × 834 |
| R26 · Tablet, settings, quick menu | [HTML](./boards/r26-tablet-settings-quick-menu.html) | [PNG](./previews/r26-tablet-settings-quick-menu.png) | 1194 × 834 |
| R27 · Tablet, settings, layer menu | [HTML](./boards/r27-tablet-settings-layer-menu.html) | [PNG](./previews/r27-tablet-settings-layer-menu.png) | 1194 × 834 |
| R28 · Tablet, settings, pen and touch | [HTML](./boards/r28-tablet-settings-pen-and-touch.html) | [PNG](./previews/r28-tablet-settings-pen-and-touch.png) | 1194 × 834 |
| R29 · Tablet, settings, upright | [HTML](./boards/r29-tablet-settings-upright.html) | [PNG](./previews/r29-tablet-settings-upright.png) | 834 × 1194 |
| R30 · Tablet, new canvas, size | [HTML](./boards/r30-tablet-new-canvas-size.html) | [PNG](./previews/r30-tablet-new-canvas-size.png) | 1194 × 834 |
| R31 · Tablet, brush editor | [HTML](./boards/r31-tablet-brush-editor.html) | [PNG](./previews/r31-tablet-brush-editor.png) | 1194 × 834 |
| R32 · Tablet, export | [HTML](./boards/r32-tablet-export.html) | [PNG](./previews/r32-tablet-export.png) | 1194 × 834 |
| R33 · Tablet, palette library | [HTML](./boards/r33-tablet-palette-library.html) | [PNG](./previews/r33-tablet-palette-library.png) | 1194 × 834 |
| R34 · Tablet, templates | [HTML](./boards/r34-tablet-templates.html) | [PNG](./previews/r34-tablet-templates.png) | 1194 × 834 |

### Phone

| Board | Open | Picture | Size |
|---|---|---|---|
| S1 · Phone, gallery | [HTML](./boards/s1-phone-gallery.html) | [PNG](./previews/s1-phone-gallery.png) | 390 × 844 |
| S2 · Phone, drawing | [HTML](./boards/s2-phone-drawing.html) | [PNG](./previews/s2-phone-drawing.png) | 390 × 844 |
| S3 · Phone, brushes | [HTML](./boards/s3-phone-brushes.html) | [PNG](./previews/s3-phone-brushes.png) | 390 × 844 |
| S4 · Phone, scan a sketch | [HTML](./boards/s4-phone-scan-a-sketch.html) | [PNG](./previews/s4-phone-scan-a-sketch.png) | 390 × 844 |
| S5 · Phone, time-lapse | [HTML](./boards/s5-phone-time-lapse.html) | [PNG](./previews/s5-phone-time-lapse.png) | 390 × 844 |
| S6 · Phone, arrange buttons | [HTML](./boards/s6-phone-arrange-buttons.html) | [PNG](./previews/s6-phone-arrange-buttons.png) | 390 × 844 |
| S7 · Phone, layouts | [HTML](./boards/s7-phone-layouts.html) | [PNG](./previews/s7-phone-layouts.png) | 390 × 844 |
| S8 · Phone, colour palettes | [HTML](./boards/s8-phone-colour-palettes.html) | [PNG](./previews/s8-phone-colour-palettes.png) | 390 × 844 |
| S9 · Phone, trace | [HTML](./boards/s9-phone-trace.html) | [PNG](./previews/s9-phone-trace.png) | 390 × 844 |
| S10 · Phone, annotate | [HTML](./boards/s10-phone-annotate.html) | [PNG](./previews/s10-phone-annotate.png) | 390 × 844 |
| S14 · Phone, annotate by hand | [HTML](./boards/s14-phone-annotate-by-hand.html) | [PNG](./previews/s14-phone-annotate-by-hand.png) | 390 × 844 |
| S11 · Phone, more menu | [HTML](./boards/s11-phone-more-menu.html) | [PNG](./previews/s11-phone-more-menu.png) | 390 × 844 |
| S12 · Phone, tags | [HTML](./boards/s12-phone-tags.html) | [PNG](./previews/s12-phone-tags.png) | 390 × 844 |
| S13 · Phone, focus on | [HTML](./boards/s13-phone-focus-on.html) | [PNG](./previews/s13-phone-focus-on.png) | 390 × 844 |
| S15 · Phone, search | [HTML](./boards/s15-phone-search.html) | [PNG](./previews/s15-phone-search.png) | 390 × 844 |
| S16 · Phone, first open | [HTML](./boards/s16-phone-first-open.html) | [PNG](./previews/s16-phone-first-open.png) | 390 × 844 |
| S17 · Phone, new canvas | [HTML](./boards/s17-phone-new-canvas.html) | [PNG](./previews/s17-phone-new-canvas.png) | 390 × 844 |
| S18 · Phone, elements | [HTML](./boards/s18-phone-elements.html) | [PNG](./previews/s18-phone-elements.png) | 390 × 844 |
| S19 · Phone, paper | [HTML](./boards/s19-phone-paper.html) | [PNG](./previews/s19-phone-paper.png) | 390 × 844 |
| S20 · Phone, size and opacity | [HTML](./boards/s20-phone-size-and-opacity.html) | [PNG](./previews/s20-phone-size-and-opacity.png) | 390 × 844 |
| S21 · Phone, Minimal layout | [HTML](./boards/s21-phone-minimal-layout.html) | [PNG](./previews/s21-phone-minimal-layout.png) | 390 × 844 |
| S22 · Phone, a change could not be saved | [HTML](./boards/s22-phone-a-change-could-not-be-saved.html) | [PNG](./previews/s22-phone-a-change-could-not-be-saved.png) | 390 × 844 |
| S23 · Phone, settings | [HTML](./boards/s23-phone-settings.html) | [PNG](./previews/s23-phone-settings.png) | 390 × 844 |
| S24 · Phone, settings, canvas | [HTML](./boards/s24-phone-settings-canvas.html) | [PNG](./previews/s24-phone-settings-canvas.png) | 390 × 844 |
| S25 · Phone, settings, pen and touch | [HTML](./boards/s25-phone-settings-pen-and-touch.html) | [PNG](./previews/s25-phone-settings-pen-and-touch.png) | 390 × 844 |

The sample drawings, the microscope picture and the sliced cell are invented, not real data.
