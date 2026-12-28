import React, {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import Link from '@docusaurus/Link';
import {homeNotice, type HomeDocs, type HomeNotice} from './rule.mjs';
import styles from './styles.module.css';

type Props = {
  docs: HomeDocs;
  /** The site's top bar. It must be positioned and have a z-index: the box hangs under it and moves with it. */
  bar: string;
  /** Space between the box and the right edge of the bar, so that it lines up with what is in the bar. */
  inset: string;
};

// Spec: ~/BGit/all/film/pm/subp/legal/terms_on_homepage.mdx
/**
 * On the homepage, right under the top bar: our Terms of Service or Privacy Policy changed in the last 4 months.
 * Decided in the visitor's browser: the page was built once and may be months old by now.
 */
export default function LegalHomeBox({docs, bar, inset}: Props): React.ReactNode {
  const [shown, setShown] = useState<{notice: HomeNotice; under: Element | null} | null>(null);

  useEffect(() => {
    const notice = homeNotice(docs);
    setShown(notice && {notice, under: document.querySelector(bar)});
  }, [docs, bar]);

  if (!shown) return null;
  const {notice, under} = shown;
  const last = notice.rows.length - 1;
  return createPortal(
    <aside
      className={`${styles.box} ${under ? styles.underBar : styles.corner}`}
      style={under ? {right: inset} : undefined}
      aria-label="Change to our terms"
      data-legal-home-box="">
      <Link className={styles.link} to={notice.href} title={`Last changed ${notice.lastChanged}`}>
        {notice.rows.map((row, i) => (
          <span key={row} className={styles.row}>
            {row}
            {i === last && (
              <svg className={styles.chevron} viewBox="0 0 6 10" aria-hidden="true">
                <path d="M1 1l4 4-4 4" />
              </svg>
            )}{' '}
          </span>
        ))}
      </Link>
    </aside>,
    under ?? document.body,
  );
}
