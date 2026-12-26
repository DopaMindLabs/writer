import { expect, type Page } from '@playwright/test';
import { revealReply, showCode } from '../../e2e/_pairing';

/**
 * Feed the displayed symbol to the real scanner. WebKit also needs its
 * simulated media capture session to expose reachable LAN candidates.
 */
const pointAtCode = async (reading: Page, png: Buffer, webkit: boolean) => {
  await reading.evaluate(async ({ image, useCapture }) => {
    const bitmap = await createImageBitmap(new Blob([
      Uint8Array.from(atob(image), (letter) => letter.charCodeAt(0)),
    ], { type: 'image/png' }));
    // WebKit can collect the navigator.mediaDevices wrapper between clicks.
    // The prototype survives for the lifetime of this isolated test page.
    const media = MediaDevices.prototype;
    const capture = media.getUserMedia.bind(navigator.mediaDevices);
    media.getUserMedia = async (constraints) => {
      media.getUserMedia = capture;
      if (useCapture) {
        const simulated = await capture(constraints);
        for (const track of simulated.getTracks()) track.stop();
      }
      const canvas = document.createElement('canvas');
      canvas.width = 1280;
      canvas.height = 720;
      const drawing = canvas.getContext('2d');
      if (!drawing) throw new Error('No camera canvas');
      const stream = canvas.captureStream(10);
      const draw = () => {
        if (!stream.active) {
          bitmap.close();
          return;
        }
        drawing.fillStyle = 'grey';
        drawing.fillRect(0, 0, canvas.width, canvas.height);
        drawing.drawImage(bitmap, 320, 40, 640, 640);
        requestAnimationFrame(draw);
      };
      draw();
      return stream;
    };
  }, { image: png.toString('base64'), useCapture: webkit });
};

/** Drive the camera once per symbol, including on hosts with several interfaces. */
export const scanFirstCode = async (showing: Page, reading: Page, webkit: boolean) => {
  if (webkit) await reading.context().grantPermissions(['camera']);
  await showCode(showing);
  await reading.getByTestId('pairing-start-scan').click();
  const symbol = showing.getByRole('img', { name: 'Pairing code from this device' });
  const next = showing.getByRole('button', { name: 'Next', exact: true });
  for (let part = 1; ; part += 1) {
    await pointAtCode(reading, await symbol.screenshot(), webkit);
    await reading.getByRole('button', { name: 'Use the camera' }).click();
    if (!(await next.isVisible()) || await next.isDisabled()) break;
    await expect(reading.getByTestId('pairing-scan-progress')).toContainText('Read ' + String(part) + ' of');
    await next.click();
  }
  await expect(reading.getByTestId('pairing-reply-step')).toBeVisible({ timeout: 30_000 });
  await revealReply(reading);
};

/** Keep the reply inside this test and require Safari's user gesture. */
export const copyReply = async (reading: Page): Promise<string> => {
  const clipboard = await reading.evaluateHandle(() => {
    let reply = '';
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: (text: string) => {
        if (!navigator.userActivation.isActive) {
          return Promise.reject(new DOMException('Gesture required', 'NotAllowedError'));
        }
        reply = text;
        return Promise.resolve();
      },
    } });
    return () => reply;
  });
  await reading.getByRole('button', { name: 'Copy reply' }).click();
  await expect(reading.getByText(/Reply copied/)).toBeVisible();
  await expect(reading.getByTestId('pairing-reply-shown')).toBeInViewport({ ratio: 1 });
  return clipboard.evaluate((read) => read());
};
