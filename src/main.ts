// Entry point: page styles, the phone menu and the landing's pointer field.
import './styles/index.css';
import { initField } from './scripts/field';
import { initMenu } from './scripts/menu';

const nav = document.querySelector<HTMLElement>('nav.hx-nav');
if (nav) initMenu(nav);

const landing = document.querySelector<HTMLElement>('section.s-landing');
if (landing) initField(landing);
