/** Below LOW is background, above HIGH is person. Between them the edge fades. */
const LOW = 0.35; const HIGH = 0.75;

/** Turns how sure the model is about each pixel into picture data whose alpha keeps only the person. */
export function edgeAlpha(confidence: Float32Array): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(confidence.length * 4);
  confidence.forEach((c, i) => {
    const t = Math.min(1, Math.max(0, (c - LOW) / (HIGH - LOW)));
    out[i * 4 + 3] = Math.round(t * t * (3 - 2 * t) * 255);
  });
  return out;
}
/** False when almost no pixel is a person, such as in a photo of a product. Cutting that out would leave nothing. */
export const hasPerson = (confidence: Float32Array): boolean => confidence.reduce((n, c) => n + (c > HIGH ? 1 : 0), 0) > confidence.length * 0.01;
export function fitWithin(width: number, height: number, max: number): { width: number; height: number } {
  const k = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * k)), height: Math.max(1, Math.round(height * k)) };
}
