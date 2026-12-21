import React from 'react';import {createRoot} from 'react-dom/client';import './styles/index.css';import {App} from './components/App';
createRoot(document.getElementById('root')!).render(<App/>);
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`));
