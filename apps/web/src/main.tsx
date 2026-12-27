import '@openheygen/ui-theme/theme.css';
import { openStore, registerCutout } from '@openheygen/studio-core';
import { BRAND } from '@openheygen/ui-theme';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Root } from './root.tsx';
import { AppProvider } from './services.tsx';

document.title = BRAND.name;
// Several megabytes, so it is only fetched when a scene uses it.
registerCutout(async () => (await import('./cutout/cutout.ts')).loadCutter());
const root = createRoot(document.getElementById('root')!);
openStore().then(
  (store) => root.render(<StrictMode><AppProvider store={store}><Root /></AppProvider></StrictMode>),
  () => root.render(<div className="empty"><h3>This browser is blocking storage</h3><p>Projects are saved in your browser. Turn off private mode or allow site data, then reload.</p></div>),
);
