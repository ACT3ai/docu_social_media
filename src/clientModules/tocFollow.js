// A long contents list ("on this page") scrolls on its own: keep the entry for the section being read in view.
// It moves only when the theme marks another entry, so scrolling the list by hand is never fought. Only the list
// moves, not the page.
import {scrollFor} from './tocFollow/scrollFor.mjs';

const ACTIVE = 'table-of-contents__link--active';

if (typeof window !== 'undefined') {
  let last = null;
  const follow = (item) => {
    if (item === last) return;
    last = item;
    const list = item.closest('.thin-scrollbar');
    if (list) list.scrollTop += scrollFor(list.getBoundingClientRect(), item.getBoundingClientRect());
  };
  new MutationObserver((changes) => {
    const hit = changes.find((c) => c.target.classList.contains(ACTIVE));
    if (hit) follow(hit.target);
  }).observe(document.documentElement, {subtree: true, attributes: true, attributeFilter: ['class']});
}
