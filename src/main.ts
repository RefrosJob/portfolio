// Entry point: page styles, the phone menu, the landing's pointer field, the
// Contact Copy field and the email fallback dialog.
import './styles/index.css';
import { bindCopyField } from './scripts/copy';
import { initEmailDialog } from './scripts/email-dialog';
import { initField } from './scripts/field';
import { initMenu } from './scripts/menu';

const ADDRESS = 'refrosjob@gmail.com';

const nav = document.querySelector<HTMLElement>('nav.hx-nav');
if (nav) initMenu(nav);

const landing = document.querySelector<HTMLElement>('section.s-landing');
if (landing) initField(landing);

const contactCopy = document.getElementById('contact-copy');
if (contactCopy) bindCopyField(contactCopy, ADDRESS);

const mailDialog = document.querySelector<HTMLDialogElement>('dialog#mail-dialog');
if (mailDialog) {
  const menuButton = nav?.querySelector<HTMLElement>('.hx-menu-btn') ?? undefined;
  initEmailDialog(mailDialog, {
    address: ADDRESS,
    // The phone menu's Email me: the menu has closed (menu.ts), so focus goes
    // back to the menu button rather than to the hidden link.
    onBeforeOpen: (trigger) => (trigger.closest('.hx-sheet') ? menuButton : undefined),
  });
}
