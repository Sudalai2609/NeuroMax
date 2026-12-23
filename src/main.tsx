import './testing/sandbox';
import './testing/agent';
import {createRoot} from 'react-dom/client';
import './styles/index.css';
import {App} from './components/App';
createRoot(document.getElementById('root')!).render(<App/>);
void navigator.storage?.persist?.();   // ask the browser not to evict local data
if('serviceWorker' in navigator){
 const had=!!navigator.serviceWorker.controller;   // an update (not the first install) -> offer a reload
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)window.dispatchEvent(new Event('coglab-update'));});
 addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js');});}

import {applyContrast} from './storage/prefs';
applyContrast();
