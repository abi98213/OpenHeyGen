import { expect, test } from 'vitest';
import { edgeAlpha, fitWithin, hasPerson } from './mask.ts';

test('background is clear, the person is solid and the edge fades', () => {
  const a = edgeAlpha(new Float32Array([0, 0.3, 0.55, 0.8, 1]));
  expect([3, 7, 11, 15, 19].map((i) => a[i])).toEqual([0, 0, 128, 255, 255]);
});
test('a picture without a person is recognised', () => {
  const picture = (sure: number) => new Float32Array(1000).fill(0.02).fill(0.98, 0, sure);
  expect([0, 5, 200].map((n) => hasPerson(picture(n)))).toEqual([false, false, true]);
});
test('large pictures shrink and keep their shape', () => {
  expect(fitWithin(3200, 1600, 1600)).toEqual({ width: 1600, height: 800 });
  expect(fitWithin(400, 300, 1600)).toEqual({ width: 400, height: 300 });
});
