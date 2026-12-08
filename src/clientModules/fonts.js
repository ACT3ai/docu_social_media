// Self-hosted fonts (Newsreader for display, Public Sans for UI/body: internal/css/custom.css --serif / --sans).
// They ship with the site's own CSS bundle, so the page never waits on (or tells) a third-party font host.
// Why: a render-blocking fonts.googleapis.com stylesheet held the page blank whenever Google was slow, right after a
// paid ad click (found by tv/test/play/use_cases/sign_up_cpa_social, 2026-12-08).
import '@fontsource/newsreader/400.css';
import '@fontsource/newsreader/400-italic.css';
import '@fontsource/newsreader/500.css';
import '@fontsource/newsreader/500-italic.css';
import '@fontsource/newsreader/600.css';
import '@fontsource/newsreader/600-italic.css';
import '@fontsource/newsreader/700.css';
import '@fontsource/public-sans/400.css';
import '@fontsource/public-sans/500.css';
import '@fontsource/public-sans/600.css';
import '@fontsource/public-sans/700.css';
