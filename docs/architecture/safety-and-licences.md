# Safety and licences

This is not legal advice.

## What the app does today

| Risk | Protection | Limit |
|---|---|---|
| Someone's face or voice is used without permission | The app asks who it is, and needs a separate confirmation, for every photo and recording | It records the answer. It cannot check it |
| An imported project brings someone else's permission | Permission never travels in a file. It must be confirmed again | |
| Viewers think the video is real | A visible "AI-generated" label, on by default | The user can turn it off, and must then check the rules that apply |
| A script goes to a service nobody chose | Only the chosen voice source is ever used, whatever the project file says | |
| A key leaks | Kept for this tab by default. Never put in errors, project files or web addresses. Plain `http` is refused except on this computer | Other pages on the same web address can read browser storage |

The user controls a web page, so nothing in it can be enforced against them. Enforced checks need a server that someone else runs (v2d).

A public service for many people would also need checks that open code cannot give: verified consent, matching against lists of known abuse pictures, a way to report, people who review, and legal approval before launch. No open moderation model finds all of this reliably.

Summaries of the EU AI Act say that the duty in Article 50 to disclose synthetic video and sound that looks like real people applies since August 2026. That is one reason why the label is on by default.

**Plan:** consent for cloned voices before any cloning ships, with the person reading a one-time sentence aloud. Signed metadata (C2PA) and hidden watermarks (VideoSeal, AudioSeal) next to the visible label. A server-side check for public figures and sexual content.

## Names and originality

- Do not add another company's code, artwork, icons, wording, avatars, voices or templates.
- Company names appear only to say what a source is. The app states that it is independent of them.
- Before a public launch, have a lawyer check the name.

## Model licences

A model has up to four licences: code, weights, bundled parts and training data. A runner plugin must state the first two and where they were read. These were read on 25 December 2026. We ran none of them.

**First choices to test**

| Stage | Model | Licence | Memory stated by its authors |
|---|---|---|---|
| Voice | `hexgrad/Kokoro-82M` | Apache 2.0. Check whether your installation adds espeak-ng, which is GPL | Not stated |
| Voice, with cloning | `openbmb/VoxCPM2` | Apache 2.0 | About 8 GB |
| Talking photo | `BadToBest/EchoMimicV3` | Apache 2.0. The licence of its RetinaFace face-detection weights is not confirmed | 12 GB |
| Talking photo, larger | `meituan-longcat/LongCat-Video-Avatar-1.6` | MIT. It bundles a voice separator whose licence is not confirmed | Not stated |
| Lip-sync | `KlingTeam/X-Dub` | Apache 2.0. One person at a time | About 21 GB |
| Speech to text | `openai/whisper-large-v3-turbo` | MIT | Not checked |
| Translation | `tencent/Hy-MT3-1.8B` or `-7B` | Apache 2.0 | Not checked |

**Also read, for later stages**

| Stage | Model | Licence | To watch |
|---|---|---|---|
| Voice, with cloning | `Qwen/Qwen3-TTS-12Hz-1.7B-Base` | Apache 2.0 | Second choice, 10 languages |
| Talking photo | `MeiGen-AI/InfiniteTalk` | Apache 2.0 | Also needs an MIT speech model |
| Lip-sync, small card | `TMElyralab/MuseTalk` 1.5 | MIT | Check the training data notice and the face detector |
| Lip-sync | `ByteDance/LatentSync-1.6` | Apache 2.0, weights OpenRAIL++ | Only after replacing its InsightFace detector |
| Word timing | `Qwen/Qwen3-ForcedAligner-0.6B` | Apache 2.0 | |
| Who speaks when | `nvidia/Nemotron-3-Diarization` | OpenMDW 1.1 | Read those terms first. Up to 8 speakers |
| Voice and music apart | `inworld/voice-isolator-v1.5` | Apache 2.0 | Could replace the separator in LongCat |
| Finding faces | MediaPipe BlazeFace, `opencv/face_detection_yunet` | Apache 2.0, MIT | Safe replacements for InsightFace and RetinaFace |
| Background removal, in the page | MediaPipe selfie segmenter | Apache 2.0, from its [model card](https://storage.googleapis.com/mediapipe-assets/Model%20Card%20MediaPipe%20Selfie%20Segmentation.pdf) | Already used. The only model file in this repository, 250 KB. See [its readme](../../apps/web/src/cutout/README.md) |
| Background removal, finer | `ZhengPeng7/BiRefNet` | MIT | Name it yourself in `rembg` |
| Upscaling | `JunhaoZhuang/FlashVSR-v1.1`, `xinntao/Real-ESRGAN` | Apache 2.0, BSD-3 | The weights of Real-ESRGAN state no licence |
| Moderation | `Qwen/Qwen3Guard-Gen-4B`, `Marqo/nsfw-image-detection-384` | Apache 2.0 | A first filter, not enough by itself |
| Marking | `contentauth/c2pa-rs`, `facebook/video_seal`, `facebook/audioseal` | MIT, Apache 2.0 | |

Labels on model pages often leave out what a model depends on. Read the licences of the whole chain before a model becomes a default.

**Traps**

- **`@mediapipe/tasks-vision` 1.0 and later** sends usage metrics to Google and has no switch for it. Stay on 0.10.35, which has no such code. A test fails if that changes.
- **InsightFace models** are for non-commercial research only, although the code is MIT. LatentSync, Ditto, LivePortrait, ComplexSync and LipForcing use them.
- **Wav2Lip, F5-TTS weights, XTTS and CodeFormer** are not free for commercial use.
- **HunyuanVideo-Avatar** excludes the EU, the UK and South Korea. Models that reuse its parts inherit that.
- **EchoMimicV3** loads its RetinaFace detector in the example app. Its `flash` path, or MediaPipe or YuNet for the face position, avoids that. The 12 GB figure comes from the example app, so measure it again.
- **`rembg`** is MIT, but its default model, `RMBG-2.0`, needs a paid licence for commercial use. Always choose the model yourself.
- **Apple's system voices** are for personal, non-commercial use, and not for public sharing. The app shows this wherever they can be used.
- **Fine on fal does not mean fine at home.** A service may have its own agreement with a model's owner.
