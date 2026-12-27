import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const read = (path: string) => readFileSync(`node_modules/@mediapipe/tasks-vision/${path}`, 'latin1');

test('the runtime has no code that reports to a server', () => {
  // From 1.0 the package posts usage metrics to odml.pa.googleapis.com. See README.md.
  for (const file of ['vision_bundle.mjs', 'wasm/vision_wasm_internal.js', 'wasm/vision_wasm_internal.wasm'])
    expect(read(file), file).not.toMatch(/odml\.pa|play\.googleapis|clearcut|\/v1\/log/i);
});
