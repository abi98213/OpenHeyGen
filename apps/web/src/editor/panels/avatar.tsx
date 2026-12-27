import type { Avatar, AvatarLayout, Scene } from '@openheygen/contracts';
import { hasConsent, usesMotion } from '@openheygen/studio-core';
import { Button, Notice, Segmented, Slider, Tabs } from '@openheygen/ui-theme';
import { ChevronRight, UserRound } from 'lucide-react';
import { useState } from 'react';
import { cleanPicture, PICTURE_TYPES } from '../../pages/common/photo.ts';
import { SearchBox } from '../../pages/common/ui.tsx';
import { useApp, useAssetUrl } from '../../services.tsx';
import { RecordingPill } from '../audio.tsx';
import { ColorField, FileButton, percent, Section } from '../controls.tsx';
import { useEditor, usePanelHead } from '../context.tsx';
import { useRemoveBackground } from '../remove-background.ts';
import { LAYOUTS } from '../toolbar.tsx';
import { VoicePicker, VoiceSample, VoiceSliders } from '../voice.tsx';

function Face({ avatar, chosen, onPick }: { avatar: Avatar; chosen: boolean; onPick: (id: string) => void }) {
  const url = useAssetUrl(avatar.photoAssetId); const blocked = !hasConsent(avatar);
  return <button type="button" className="ed-avatar" aria-pressed={chosen} disabled={blocked} title={blocked ? `Confirm you may use this photo of ${avatar.name} in Avatars first` : avatar.name} onClick={() => onPick(avatar.id)}>{url ? <img src={url} alt="" /> : <UserRound size={20} />}<span>{avatar.name}</span></button>;
}
type Shelf = 'ready' | 'blocked';
function AvatarList() {
  const { state, scene, avatars, openTool } = useEditor(); const [query, setQuery] = useState(''); const [shelf, setShelf] = useState<Shelf>('ready');
  const blocked = avatars.filter((a) => !hasConsent(a)); const tab = blocked.length ? shelf : 'ready'; const q = query.trim().toLowerCase();
  const shown = (tab === 'blocked' ? blocked : avatars.filter(hasConsent)).filter((a) => a.name.toLowerCase().includes(q));
  if (!avatars.length) return <><p className="small muted">You have no avatars yet. An avatar is a photo of someone who agreed to be animated.</p><a className="btn btn-block btn-primary" href="#/avatars?new=1">Add an avatar</a></>;
  return <>
    {blocked.length ? <Tabs value={tab} onChange={setShelf} options={[{ value: 'ready', label: 'Ready to use' }, { value: 'blocked', label: 'Need permission' }]} /> : null}
    <SearchBox label="Search avatars" value={query} onChange={setQuery} />
    {tab === 'blocked' ? <p className="small muted">Confirm that you may use these photos before you animate them. <a href="#/avatars">Go to avatars</a></p> : null}
    {shown.length ? <div className="ed-grid2">{shown.map((a) => <Face key={a.id} avatar={a} chosen={a.id === scene.avatarId} onPick={(avatarId) => { state.updateScene(scene.id, { avatarId }); openTool('avatar'); }} />)}</div>
      : <p className="small muted">{q ? 'No avatars match. Try another name.' : 'No avatar is ready yet. Confirm that you may use a photo first.'}</p>}
    <a className="btn btn-block" href="#/avatars?new=1">Add an avatar</a>
  </>;
}

export default function AvatarPanel() {
  const { scene, sceneIndex, avatars, page } = useEditor(); const avatar = avatars.find((a) => a.id === scene.avatarId); const listing = page === 'replace';
  usePanelHead(listing ? 'Choose an avatar' : `Avatar and voice (scene ${sceneIndex + 1})`);
  return listing ? <AvatarList /> : <Presenter avatar={avatar} />;
}

function Presenter({ avatar }: { avatar: Avatar | undefined }) {
  const { store } = useApp(); const { state, scene, project, face, voiceFor, openTool } = useEditor(); const { voice, layout, background: bg } = scene;
  const photo = useAssetUrl(avatar?.photoAssetId); const [choosing, setChoosing] = useState(false); const cut = useRemoveBackground();
  const set = (patch: Partial<Scene>, key?: string) => state.updateScene(scene.id, patch, key ? { key: `${key}:${scene.id}` } : {});
  const setAll = (patch: Partial<Scene>) => state.update((p) => ({ ...p, scenes: p.scenes.map((s) => ({ ...s, ...patch })) }));
  const setLayout = (patch: Partial<AvatarLayout>, key?: string) => set({ layout: { ...layout, ...patch } }, key);
  const many = project.scenes.length > 1; const manifest = face?.adapter.manifest;
  const position = (label: string, axis: 'x' | 'y') => <Slider label={label} min={0} max={1} step={0.01} value={layout[axis]} format={percent} onChange={(v) => setLayout({ [axis]: v }, `layout-${axis}`)} />;
  return <>
    <button type="button" className="ed-chosen" onClick={() => openTool('avatar', 'replace')}><i>{photo ? <img src={photo} alt="" /> : <UserRound size={20} />}</i><span><b>{avatar?.name ?? 'No avatar yet'}</b>{avatar ? 'Replace avatar' : 'Choose an avatar'}</span><ChevronRight size={16} aria-hidden="true" /></button>
    {many && scene.avatarId ? <Button block onClick={() => setAll({ avatarId: scene.avatarId })}>Use this avatar in all scenes</Button> : null}

    <Section title="Voice">
      {scene.audioAssetId ? <><RecordingPill scene={scene} /><p className="small muted">This scene uses a recording. Remove it to use a generated voice.</p></> : <>
        {voice ? <div className="ed-row"><VoiceSample scene={scene} voice={voice} source={voiceFor(scene)} className="icon-btn outlined" /><b className="ed-grow ed-clip">{voice.name}</b></div> : null}
        <Button block aria-expanded={choosing} onClick={() => setChoosing(!choosing)}>{choosing ? 'Close the voice list' : voice ? 'Change voice' : 'Choose a voice'}</Button>
        {choosing ? <VoicePicker value={voice} onPick={(v) => { set({ voice: v }); setChoosing(false); }} /> : null}
        {voice ? <>
          <VoiceSliders scene={scene} voice={voice} />
          {many ? <Button block onClick={() => setAll({ voice })}>Use this voice in all scenes</Button> : null}
        </> : null}
      </>}
    </Section>

    <Section title="Animation">
      {manifest ? <p className="small">{manifest.name}. <span className="muted">{manifest.tagline}</span></p> : <Notice tone="hint">No AI source is set up to animate the photo.</Notice>}
      <a className="small link-out" href="#/settings?stage=talking-photo">Change the animation source</a>
      {face && !usesMotion(face) ? <p className="small muted">{manifest?.location === 'browser' ? 'Movement directions need a source that animates the photo.' : 'This source decides the movement by itself, so there is nothing to describe here.'}</p>
        : <label className="field"><span>Movement</span><textarea className="input" data-doc maxLength={500} placeholder="For example: calm, small nods, friendly smile" value={scene.motionPrompt} onChange={(e) => set({ motionPrompt: e.target.value }, 'motion')} /><span className="small muted">Optional. Changing it means this scene must be generated again.</span></label>}
    </Section>

    <Section title="Layout">
      <Segmented label="Layout" value={layout.mode} onChange={(mode) => setLayout({ mode, ...LAYOUTS[mode].start })} options={(['full', 'circle', 'closeup'] as const).map((value) => ({ value, label: LAYOUTS[value].name }))} />
      <Slider label="Size" min={0.2} max={2.5} step={0.01} value={layout.scale} format={percent} onChange={(scale) => setLayout({ scale }, 'scale')} />
      {position('Left to right', 'x')}{position('Top to bottom', 'y')}
      {layout.mode === 'circle' ? null : <Slider label="Corner radius" min={0} max={1} step={0.01} value={layout.radius} format={percent} onChange={(radius) => setLayout({ radius }, 'radius')} />}
      {many ? <Button block onClick={() => setAll({ layout })}>Use this layout in all scenes</Button> : null}
    </Section>

    <Section id="ed-background" title="Background">
      <ColorField label="Colour" value={bg.kind === 'color' ? bg.color : ''} onChange={(color) => set({ background: { kind: 'color', color } }, 'background')} />
      <FileButton accept={PICTURE_TYPES.join(',')} onFiles={async ([file]) => { const asset = await store.addAsset({ kind: 'image', name: file!.name, blob: await cleanPicture(file!) }); state.updateScene(scene.id, { background: { kind: 'image', assetId: asset.id } }); }}>{bg.kind === 'image' ? 'Replace the picture' : 'Use a picture'}</FileButton>
      {avatar ? <>
        <div className="field"><span>Photo behind the person</span><Segmented label="Photo behind the person" value={cut.removed ? 'remove' : 'keep'} onChange={(v) => void cut.set(v === 'remove')} options={[{ value: 'keep', label: 'Keep' }, { value: 'remove', label: cut.loading ? 'Getting ready' : 'Remove' }]} /></div>
        <p className="small muted">{cut.removed ? 'The scene background now shows behind the person. A photo without a person stays as it is.' : 'The scene background shows around the avatar. Remove the background of the avatar, make it smaller or use a circle to see more of it.'} Removing is free and runs on your device. The first time downloads about 12 MB.</p>
      </> : null}
      {many ? <Button block onClick={() => setAll({ background: bg })}>Use this background in all scenes</Button> : null}
    </Section>
  </>;
}
