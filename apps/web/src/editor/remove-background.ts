import { loadCutout } from '@openheygen/studio-core';
import { useState } from 'react';
import { messageOf } from '../pages/common/use-task.ts';
import { useApp } from '../services.tsx';
import { useEditor } from './context.tsx';

/** Takes the background out of the avatar's photo or video in the open scene. The toolbar and the avatar panel share it. */
export function useRemoveBackground() {
  const { state, scene } = useEditor(); const { toast } = useApp(); const [loading, setLoading] = useState(false);
  const set = async (cutout: boolean) => {
    // The model is loaded first, so a browser that cannot run it keeps the picture as it was.
    if (cutout) { setLoading(true); try { await loadCutout(); } catch (e) { toast(messageOf(e)); return; } finally { setLoading(false); } }
    state.updateScene(scene.id, (s) => ({ ...s, layout: { ...s.layout, cutout } }));
  };
  return { removed: scene.layout.cutout === true, loading, set };
}
