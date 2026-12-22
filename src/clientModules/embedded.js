// Shown inside another page (the Ad Center's "agree to the Terms" step): mark <html> so custom.css can hide the
// navbar, dateline and footer, and only the document is left. Nothing changes for a normal visit.
import {isEmbedded} from './embedded/isEmbedded.mjs';

if (typeof window !== 'undefined' && isEmbedded(window)) {
  document.documentElement.setAttribute('data-embedded', 'true');
}
