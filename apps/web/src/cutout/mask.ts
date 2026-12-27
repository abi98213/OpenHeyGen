/** Below LOW is background, above HIGH is person. Between them the edge fades. */
const LOW = 0.35; const HIGH = 0.75;

/** Averages each pixel with its neighbours, first along rows, then along columns. The model leaves steps along hair and single stray pixels. */
export function smooth(confidence: Float32Array, width: number, radius = 2): Float32Array {
  const height = confidence.length / width; const span = radius * 2 + 1;
  const pass = (from: Float32Array, length: number, lines: number, step: number, line: number) => {
    const to = new Float32Array(from.length); const at = (l: number, i: number) => from[l * line + Math.min(length - 1, Math.max(0, i)) * step]!;
    for (let l = 0; l < lines; l++) {
      let sum = 0; for (let i = -radius; i <= radius; i++) sum += at(l, i);
      for (let i = 0; i < length; i++) { to[l * line + i * step] = sum / span; sum += at(l, i + radius + 1) - at(l, i - radius); }
    }
    return to;
  };
  return pass(pass(confidence, width, height, 1, width), height, width, width, 1);
}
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
