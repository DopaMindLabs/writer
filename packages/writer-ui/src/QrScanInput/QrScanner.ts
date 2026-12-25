/** The host chooses how to decode a camera frame or an uploaded photo. */
export interface QrScanner {
  readonly scanImage: (source: HTMLVideoElement | File) => Promise<readonly string[]>;
}
