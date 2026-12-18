import { afterEach, describe, expect, it, vi } from 'vitest';
import { processPageImage } from '../src/browser/index';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('page image processor', () => {
  it('produces a bounded normalised source and thumbnail', async () => {
    const bitmaps = [
      { width: 1200, height: 1600, close: vi.fn() },
      { width: 1200, height: 1600, close: vi.fn() },
    ];
    vi.stubGlobal('createImageBitmap', vi.fn().mockImplementation(async () => bitmaps.shift()));
    const canvases: { width: number; height: number }[] = [];
    const createElement = () => {
      const canvas = {
        width: 0,
        height: 0,
        getContext: () => ({ drawImage: vi.fn() }),
        toBlob: (callback: BlobCallback, type?: string) =>
          callback(new Blob(['encoded'], { type: type ?? 'image/png' })),
      };
      canvases.push(canvas);
      return canvas;
    };
    vi.stubGlobal('document', { createElement });

    const input = new File(['photo'], 'page.jpg', { type: 'image/jpeg' });
    const result = await processPageImage(input);

    expect(result.source).toMatchObject({ width: 1200, height: 1600, mime: 'image/webp' });
    expect(result.thumbnail).toMatchObject({ width: 270, height: 360, mime: 'image/webp' });
    expect(canvases).toEqual([
      expect.objectContaining({ width: 1200, height: 1600 }),
      expect.objectContaining({ width: 270, height: 360 }),
    ]);
  });

  it('releases both images when the encoded thumbnail exceeds its limit', async () => {
    const close = vi.fn();
    vi.stubGlobal('createImageBitmap', async () => ({ width: 40, height: 80, close }));
    vi.stubGlobal('document', {
      createElement: () => ({
        getContext: () => ({ drawImage: vi.fn() }),
        toBlob: (callback: BlobCallback) => { callback(new Blob(['image'], { type: 'image/webp' })); },
      }),
    });
    const input = new File(['photo'], 'page.jpg', { type: 'image/jpeg' });
    await expect(processPageImage(input, { limits: { maxThumbnailBytes: 4 } })).rejects.toThrow('thumbnail');
    expect(close).toHaveBeenCalledTimes(2);
  });
});
