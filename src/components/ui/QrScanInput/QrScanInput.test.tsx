import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { QrScanner } from 'writer-qr/scan';
import { QrScanInput } from './QrScanInput';

const scannerReturning = (values: string[]): QrScanner => ({
  capability: () => Promise.resolve('native'),
  scanImage: () => Promise.resolve(values),
});

const failingScanner = (): QrScanner => ({
  capability: () => Promise.resolve('polyfill'),
  scanImage: () => Promise.reject(new Error('decode failed')),
});

const labels = {
  cameraLabel: 'Point your camera at the code',
  cameraStartLabel: 'Use the camera',
  cameraStopLabel: 'Stop the camera',
  cameraScanningLabel: 'Looking for a code…',
  cameraDeniedLabel: 'Camera access was declined.',
  cameraUnavailableLabel: 'No camera is available on this device.',
  fileLabel: 'Upload a photo of the code',
  pasteLabel: 'Or paste the code',
  submitLabel: 'Use this code',
  unreadableLabel: 'No code found in that image.',
  // Nothing here exercises the camera; a rejecting stub keeps these tests off
  // the real `getUserMedia`, which a test environment does not have.
  requestCamera: () => Promise.reject(new Error('no camera in tests')),
};

const imageFile = () =>
  new File([new Uint8Array([1, 2, 3])], 'code.png', { type: 'image/png' });

describe('file fallback', () => {
  it('reports the payload decoded from an uploaded image', async () => {
    const onScan = vi.fn();
    render(
      <QrScanInput {...labels} scanner={scannerReturning(['PAYLOAD-1'])} onScan={onScan} />,
    );
    await userEvent.upload(screen.getByLabelText(labels.fileLabel), imageFile());
    await vi.waitFor(() => {
      expect(onScan).toHaveBeenCalledWith('PAYLOAD-1');
    });
  });

  it('reports the first code when an image happens to contain several', async () => {
    const onScan = vi.fn();
    render(<QrScanInput {...labels} scanner={scannerReturning(['A', 'B'])} onScan={onScan} />);
    await userEvent.upload(screen.getByLabelText(labels.fileLabel), imageFile());
    await vi.waitFor(() => {
      expect(onScan).toHaveBeenCalledWith('A');
    });
  });

  it('says so when the image holds no code, rather than failing silently', async () => {
    const onScan = vi.fn();
    render(<QrScanInput {...labels} scanner={scannerReturning([])} onScan={onScan} />);
    await userEvent.upload(screen.getByLabelText(labels.fileLabel), imageFile());
    expect(await screen.findByRole('status')).toHaveTextContent(labels.unreadableLabel);
    expect(onScan).not.toHaveBeenCalled();
  });

  it('surfaces a decoder failure the same way', async () => {
    const onScan = vi.fn();
    render(<QrScanInput {...labels} scanner={failingScanner()} onScan={onScan} />);
    await userEvent.upload(screen.getByLabelText(labels.fileLabel), imageFile());
    expect(await screen.findByRole('status')).toBeInTheDocument();
    expect(onScan).not.toHaveBeenCalled();
  });
});

describe('paste fallback', () => {
  it('keeps pasted codes separate from scans and turns off changes to case-sensitive text', async () => {
    const user = userEvent.setup();
    const onScan = vi.fn();
    const onPasteCode = vi.fn();
    render(
      <QrScanInput {...labels} scanner={scannerReturning(['image'])} onScan={onScan} onPasteCode={onPasteCode} />,
    );
    const input = screen.getByLabelText(labels.pasteLabel);
    expect(input).toHaveAttribute('autocapitalize', 'none');
    expect(input).toHaveAttribute('autocorrect', 'off');
    await user.click(input);
    await user.paste('MixedCase aBc');
    await user.keyboard('{Enter}');
    expect(onPasteCode).toHaveBeenCalledExactlyOnceWith('MixedCase aBc');
    await user.upload(screen.getByLabelText(labels.fileLabel), imageFile());
    expect(onScan).toHaveBeenCalledExactlyOnceWith('image');
  });

  it('accepts a payload typed or pasted by hand', async () => {
    // The last link in the accessibility chain: no camera, no image, no photo.
    const onScan = vi.fn();
    render(<QrScanInput {...labels} scanner={scannerReturning([])} onScan={onScan} />);
    await userEvent.type(screen.getByLabelText(labels.pasteLabel), 'PASTED-PAYLOAD');
    await userEvent.click(screen.getByRole('button', { name: labels.submitLabel }));
    expect(onScan).toHaveBeenCalledWith('PASTED-PAYLOAD');
  });

  it('trims surrounding whitespace a copy tends to bring along', async () => {
    const onScan = vi.fn();
    render(<QrScanInput {...labels} scanner={scannerReturning([])} onScan={onScan} />);
    await userEvent.type(screen.getByLabelText(labels.pasteLabel), '  PADDED  ');
    await userEvent.click(screen.getByRole('button', { name: labels.submitLabel }));
    expect(onScan).toHaveBeenCalledWith('PADDED');
  });

  it('does not submit an empty value', async () => {
    const onScan = vi.fn();
    render(<QrScanInput {...labels} scanner={scannerReturning([])} onScan={onScan} />);
    await userEvent.click(screen.getByRole('button', { name: labels.submitLabel }));
    expect(onScan).not.toHaveBeenCalled();
  });

  it('submits on Enter as well as the button', async () => {
    const onScan = vi.fn();
    render(<QrScanInput {...labels} scanner={scannerReturning([])} onScan={onScan} />);
    await userEvent.type(screen.getByLabelText(labels.pasteLabel), 'TYPED{Enter}');
    expect(onScan).toHaveBeenCalledWith('TYPED');
  });

  it('empties the field after a submit', async () => {
    // A payload can span several symbols. Leaving the previous one in place
    // makes the next paste land after it, producing an invalid code for a
    // reason the user cannot see.
    render(<QrScanInput {...labels} scanner={scannerReturning([])} onScan={vi.fn()} />);
    await userEvent.type(screen.getByLabelText(labels.pasteLabel), 'FIRST{Enter}');
    expect(screen.getByLabelText(labels.pasteLabel)).toHaveValue('');
  });

  it('reads consecutive symbols without them accumulating', async () => {
    const onScan = vi.fn();
    render(<QrScanInput {...labels} scanner={scannerReturning([])} onScan={onScan} />);
    await userEvent.type(screen.getByLabelText(labels.pasteLabel), 'SYMBOL-1{Enter}');
    await userEvent.type(screen.getByLabelText(labels.pasteLabel), 'SYMBOL-2{Enter}');
    expect(onScan).toHaveBeenNthCalledWith(1, 'SYMBOL-1');
    expect(onScan).toHaveBeenNthCalledWith(2, 'SYMBOL-2');
  });
});

describe('accessibility', () => {
  it('labels every input so none depends on a placeholder', async () => {
    render(<QrScanInput {...labels} scanner={scannerReturning([])} onScan={vi.fn()} />);
    expect(
      screen.getByRole('button', { name: labels.cameraStartLabel }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(labels.fileLabel)).toBeInTheDocument();
    expect(screen.getByLabelText(labels.pasteLabel)).toBeInTheDocument();
  });

  it('is fully operable from the keyboard', async () => {
    const onScan = vi.fn();
    render(<QrScanInput {...labels} scanner={scannerReturning([])} onScan={onScan} />);
    // Camera first, then the two camera-free paths, in the order they appear.
    await userEvent.tab();
    expect(screen.getByRole('button', { name: labels.cameraStartLabel })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByLabelText(labels.fileLabel)).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByLabelText(labels.pasteLabel)).toHaveFocus();
    await userEvent.keyboard('KEYBOARD{Enter}');
    expect(onScan).toHaveBeenCalledWith('KEYBOARD');
  });

  it('announces the outcome politely rather than stealing focus', async () => {
    render(<QrScanInput {...labels} scanner={scannerReturning([])} onScan={vi.fn()} />);
    await userEvent.upload(screen.getByLabelText(labels.fileLabel), imageFile());
    const status = await screen.findByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
  });
});
