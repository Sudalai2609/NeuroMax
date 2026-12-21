import {createRoot} from 'react-dom/client';
import './styles/index.css';
import {App} from './components/App';
createRoot(document.getElementById('root')!).render(<App/>);
if('serviceWorker' in navigator)addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js');});
