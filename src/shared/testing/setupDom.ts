import '@testing-library/jest-dom/vitest';
import { expect } from 'vitest';

const REACT_ID_TOKEN = /^(?:radix-)?_r_[a-z0-9]+_$/i;
expect.addSnapshotSerializer({
  test: (val) => typeof val === 'string' && REACT_ID_TOKEN.test(val),
  serialize: (val, config, indentation, depth, refs, printer) =>
    printer(
      (val as string).replace(/_r_[a-z0-9]+_/gi, '_r_*_'),
      config,
      indentation,
      depth,
      refs,
    ),
});

// Writer UI tests the artwork. Keep the rendered name, size and accessible
// attributes here, along with any unrelated SVG content in the same snapshot.
const shapes = 'path, circle, line, rect, polygon, polyline, ellipse';
expect.addSnapshotSerializer({
  test: (node) =>
    typeof SVGSVGElement !== 'undefined' &&
    node instanceof SVGSVGElement &&
    node.classList.contains('lucide') &&
    node.querySelector(shapes) !== null,
  serialize: (icon: SVGSVGElement, config, indentation, depth, refs, printer) => {
    const copy = document.importNode(icon, true);
    copy.querySelectorAll(shapes).forEach((shape) => { shape.remove(); });
    return printer(copy, config, indentation, depth, refs);
  },
});

if (typeof Element !== 'undefined') {
  type WithPointerCapture = Element & {
    setPointerCapture: (id: number) => void;
    hasPointerCapture: (id: number) => boolean;
    releasePointerCapture: (id: number) => void;
  };
  const proto = Element.prototype as Partial<WithPointerCapture>;
  if (!proto.setPointerCapture) proto.setPointerCapture = () => {};
  if (!proto.hasPointerCapture) proto.hasPointerCapture = () => false;
  if (!proto.releasePointerCapture) proto.releasePointerCapture = () => {};
  const scrollProto = Element.prototype as Partial<{
    scrollIntoView: () => void;
  }>;
  if (!scrollProto.scrollIntoView) scrollProto.scrollIntoView = () => {};
}

if (typeof URL !== 'undefined') {
  const u = URL as unknown as {
    createObjectURL: (obj: Blob) => string;
    revokeObjectURL: (url: string) => void;
  };
  let counter = 0;
  u.createObjectURL = () => `blob:mock/${String(++counter)}`;
  u.revokeObjectURL = () => {};
}
