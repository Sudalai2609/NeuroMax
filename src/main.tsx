import {createRoot} from 'react-dom/client';
import './styles/index.css';
import {App} from './components/App';
createRoot(document.getElementById('root')!).render(<App/>);
void navigator.storage?.persist?.();   // ask the browser not to evict local data
if('serviceWorker' in navigator)addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js');});
