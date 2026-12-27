/**
 * Removes the background behind a presenter while a frame is painted. Core knows nothing about the model:
 * the app registers one, and it is only loaded when a scene asks for it.
 */
import type { Project } from '@openheygen/contracts';

/** Returns the person on a clear background. Called for every painted frame, so it must be synchronous. */
export type Cutter = (source: CanvasImageSource) => CanvasImageSource;

let load: (() => Promise<Cutter>) | null = null;
let loading: Promise<void> | null = null;
let cutter: Cutter | null = null;
let broken = false;

export function registerCutout(loader: () => Promise<Cutter>): void { load = loader; loading = null; cutter = null; broken = false; }
export const usesCutout = (project: Project): boolean => project.scenes.some((s) => s.layout.cutout);

/** Call before painting a project that uses it. A failed load can be tried again. */
export function loadCutout(): Promise<void> {
  if (!load) return Promise.reject(new Error('Background removal is not available here.'));
  loading ??= load().then((fn) => { cutter = fn; }, (cause: unknown) => {
    loading = null;
    throw new Error('Background removal could not start in this browser. It needs WebGL, also called hardware acceleration. Turn that on, or keep the background.', { cause });
  });
  return loading;
}
/** null while the model is not loaded, or when it fails. The caller then paints the picture as it is. */
export function cutOut(source: CanvasImageSource): CanvasImageSource | null {
  if (!cutter) return null;
  try { const made = cutter(source); broken = false; return made; } catch { broken = true; return null; }
}
/** True when the last picture could not be cut. An export stops, so it never shows a background that was meant to go. */
export const cutoutFailed = (): boolean => broken;
