import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  normalisePageImage,
  SUPPORTED_PAGE_IMAGE_MIME_TYPES,
} from '../src/browser/index';

const installCanvas = (options: { result?: Blob | null; available?: boolean } = {}) => {
  const drawImage = vi.fn();
  const { result = new Blob(['encoded'], { type: 'image/webp' }), available = true } = options;
  vi.stubGlobal('document', {
    createElement: (tag: string) => {
      expect(tag).toBe('canvas');
      return {
        getContext: () => available ? { drawImage } : null,
        toBlob: (callback: BlobCallback) => { callback(result); },
      };
    },
  });
  return { drawImage };
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('page image normalisation', () => {
  it('orientation-normalises and downsizes a large browser-decoded photo', async () => {
    const close = vi.fn();
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn().mockResolvedValue({ width: 6000, height: 4000, close }),
    );
    const { drawImage } = installCanvas();

    const result = await normalisePageImage(
      new File(['photo'], 'page.jpg', { type: 'image/jpeg' }),
    );

    expect(createImageBitmap).toHaveBeenCalledWith(expect.anything(), {
      imageOrientation: 'from-image',
    });
    expect(result).toMatchObject({ width: 4096, height: 2731, mime: 'image/webp' });
    expect(result.blob.type).toBe('image/webp');
    expect(drawImage).toHaveBeenCalledOnce();
    expect(close).toHaveBeenCalledOnce();
  });

  it.each(['image/svg+xml', 'text/plain', ''])('rejects unsupported input MIME %j', async (mime) => {
    await expect(normalisePageImage(new File(['page'], 'page', { type: mime }))).rejects.toThrow(
      'image type',
    );
  });

  it('advertises only bounded raster input types', () => {
    expect(SUPPORTED_PAGE_IMAGE_MIME_TYPES).toEqual([
      'image/jpeg',
      'image/png',
      'image/webp',
    ]);
  });

  it('rejects an oversized encoded source before decoding', async () => {
    const decoder = vi.fn();
    vi.stubGlobal('createImageBitmap', decoder);

    await expect(
      normalisePageImage(
        new File(['too large'], 'page.jpg', { type: 'image/jpeg' }),
        { limits: { maxSourceBytes: 4 } },
      ),
    ).rejects.toThrow('byte limit');
    expect(decoder).not.toHaveBeenCalled();
  });

  it.each([
    { reason: 'encode', canvas: { result: null } },
    { reason: 'unavailable', canvas: { available: false } },
    { reason: 'unsupported image type', canvas: { result: new Blob(['invalid'], { type: 'text/plain' }) } },
    { reason: 'byte limit', canvas: { result: new Blob(['large output'], { type: 'image/webp' }) } },
  ])('releases the bitmap on failure ($reason)', async ({ reason, canvas }) => {
    const close = vi.fn();
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue({ width: 100, height: 200, close }));
    installCanvas(canvas);
    const input = new File(['photo'], 'page.jpg', { type: 'image/jpeg' });
    await expect(normalisePageImage(input, { limits: { maxSourceBytes: 6 } })).rejects.toThrow(reason);
    expect(close).toHaveBeenCalledOnce();
  });
});
