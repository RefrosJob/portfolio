// Entry point: page styles and the phone menu.
import './styles/index.css';
import { initMenu } from './scripts/menu';

const nav = document.querySelector<HTMLElement>('nav.hx-nav');
if (nav) initMenu(nav);
