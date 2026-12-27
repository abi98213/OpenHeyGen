/** Finds the person in a picture or video frame, on this device. Nothing is uploaded. See README.md for the licences. */
import type { Cutter } from '@openheygen/studio-core';
import modelUrl from './selfie_segmenter.tflite?url';
import { edgeAlpha, fitWithin, hasPerson, smooth } from './mask.ts';

/** The model looks at a small square, whatever the size of the picture. */
const MODEL_SIDE = 256;
/** Frames are 1280 wide at most, so a larger cut-out would only cost time. */
const MAX_SIDE = 1600;

interface Cached { canvas: HTMLCanvasElement; time: number | null }

const makeCanvas = (width: number, height: number, options?: CanvasRenderingContext2DSettings) => {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  const ctx = canvas.getContext('2d', options);
  if (!ctx) throw new Error('This browser could not open a canvas.');
  return { canvas, ctx };
};

export async function loadCutter(): Promise<Cutter> {
  // The runtime moves pictures through WebGL even when the model runs on the processor, and crashes without it.
  if (!document.createElement('canvas').getContext('webgl2')) throw new Error('WebGL is turned off.');
  const [{ ImageSegmenter }, { default: wasmLoaderPath }, { default: wasmBinaryPath }] = await Promise.all([
    import('@mediapipe/tasks-vision'),
    import('@mediapipe/tasks-vision/vision_wasm_internal.js?url'),
    import('@mediapipe/tasks-vision/vision_wasm_internal.wasm?url'),
  ]);
  const segmenter = await ImageSegmenter.createFromOptions({ wasmLoaderPath, wasmBinaryPath }, {
    baseOptions: { modelAssetPath: modelUrl, delegate: 'CPU' },
    runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false,
  });
  const small = makeCanvas(MODEL_SIDE, MODEL_SIDE, { willReadFrequently: true });
  const done = new WeakMap<object, Cached>();

  return (source) => {
    const video = source instanceof HTMLVideoElement ? source : null;
    const image = source as HTMLImageElement & HTMLCanvasElement;
    const size = fitWithin(video ? video.videoWidth : image.naturalWidth || image.width, video ? video.videoHeight : image.naturalHeight || image.height, MAX_SIDE);
    // A photo is cut once. A video is cut once per moment, however often that moment is painted.
    const time = video ? video.currentTime : null;
    const before = done.get(source);
    if (before && before.time === time) return before.canvas;

    small.ctx.clearRect(0, 0, MODEL_SIDE, MODEL_SIDE);
    small.ctx.drawImage(source, 0, 0, MODEL_SIDE, MODEL_SIDE);
    let mask: ImageData | null = null; let found = false;
    segmenter.segment(small.canvas, (result) => {
      const person = result.confidenceMasks?.at(-1);
      if (!person) return;
      const confidence = person.getAsFloat32Array(); found = hasPerson(confidence);
      mask = new ImageData(edgeAlpha(smooth(confidence, person.width)), person.width, person.height);
    });
    if (!mask) throw new Error('No mask was returned.');
    // A person may walk out of a video. A photo without one is a mistake, so it stays whole.
    if (!video && !found) throw new Error('No person was found.');
    const made: ImageData = mask;

    const canvas = before?.canvas ?? makeCanvas(size.width, size.height).canvas;
    const ctx = canvas.getContext('2d')!;
    ctx.globalCompositeOperation = 'copy';
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    const shape = makeCanvas(made.width, made.height);
    shape.ctx.putImageData(made, 0, 0);
    // Scaling the small mask up with smoothing gives a soft edge.
    ctx.imageSmoothingQuality = 'high';
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(shape.canvas, 0, 0, canvas.width, canvas.height);
    done.set(source, { canvas, time });
    return canvas;
  };
}
