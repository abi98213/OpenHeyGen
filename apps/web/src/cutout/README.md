# Background removal

Runs in the browser. Pictures and video frames never leave the device, and there is no cost per use. It needs WebGL.

| Part | Source | Licence |
|---|---|---|
| Runtime | [`@mediapipe/tasks-vision`](https://www.npmjs.com/package/@mediapipe/tasks-vision) 0.10.35, by Google | Apache-2.0 |
| `selfie_segmenter.tflite` (250 KB) | [MediaPipe image segmenter](https://ai.google.dev/edge/mediapipe/solutions/vision/image_segmenter) | Apache-2.0, stated in its [model card](https://storage.googleapis.com/mediapipe-assets/Model%20Card%20MediaPipe%20Selfie%20Segmentation.pdf) |

**Do not update the runtime past 0.10.35.** From 1.0 it sends usage metrics to Google every minute and offers no switch for it, which would break what the app promises. `privacy.test.mts` fails if the installed version has that code.

`registerCutout` in `studio-core` takes any function that returns the person on a clear background, so another model can replace this one without changing the player or the export.
