import { useEffect, type ReactNode } from "react";
import Link from "@docusaurus/Link";
import Layout from "@theme/Layout";
import clsx from "clsx";
import OpenSourceBackbones from "@site/internal/components/OpenSourceBackbones";

import styles from "./index.module.css";

function useScrollReveal() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const items = Array.from(
      document.querySelectorAll<HTMLElement>(`.${styles.reveal}`),
    );
    if (items.length === 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const show = (el: HTMLElement) => el.classList.add(styles.isVisible);
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach(show);
      return;
    }
    const inView = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      return r.top < vh * 0.92 && r.bottom > 0;
    };
    items.forEach((el) => {
      if (inView(el)) show(el);
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            show(e.target as HTMLElement);
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
    );
    items.forEach((el) => {
      if (!el.classList.contains(styles.isVisible)) io.observe(el);
    });
    const failsafe = window.setTimeout(() => items.forEach(show), 1600);
    return () => {
      io.disconnect();
      window.clearTimeout(failsafe);
    };
  }, []);
}

function Arrow() {
  return (
    <span className={styles.arrow} aria-hidden="true">
      →
    </span>
  );
}

function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.container}>
        <div className={styles.heroGrid}>
          <div>
            <p className={clsx(styles.heroTag, styles.reveal)}>
              For operators, founders, and platform builders.
            </p>
            <h1 className={clsx(styles.display, styles.heroH1, styles.reveal, styles.d1)}>
              Run your own
              <br />
              <span className={styles.red}>social network.</span>
            </h1>
            <p className={clsx(styles.heroSub, styles.reveal, styles.d1)}>
              Powered by our open-source code.
            </p>
            <p className={clsx(styles.lead, styles.heroLead, styles.reveal, styles.d2)}>
              Your company can have a social network for the whole world to
              use, like x.com — built on the open-source code behind WeCitizens
              Social. Fork it, brand it, host it. The feed, the open-network
              connections, and the moderation pipeline ship in the box.
            </p>
            <div className={clsx(styles.heroCta, styles.reveal, styles.d3)}>
              <Link
                className={clsx(styles.btn, styles.btnSolid)}
                href="mailto:contactus@act3ai.com?subject=WeCitizens%20source%20access"
              >
                Request source access <Arrow />
              </Link>
              <Link
                className={clsx(styles.btn, styles.btnOutline)}
                to="/fork/license"
              >
                Read the license
              </Link>
            </div>
          </div>

          <div className={clsx(styles.heroMedia, styles.reveal, styles.d2)}>
            <div className={styles.video}>
              <div className={styles.videoFrame}>
                <iframe
                  src="https://www.youtube.com/embed/-yWQrDJ-9kk"
                  title="Your Social Network — Overview"
                  frameBorder={0}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </div>
            <p className={styles.videoCap}>Watch: what ships in the fork.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const CARDS = [
  {
    title: "Direct subscription model",
    tag: "Revenue",
    primary: true,
    body: "Premium plans, checkout, billing, and wallet ship with the code. Your platform can earn from its subscribers.",
  },
  {
    title: "Open-network connections",
    tag: "Reach",
    body: "Nostr, Bluesky, and Mastodon support comes with the server, so your members are not shut inside one site.",
  },
  {
    title: "Moderation pipeline",
    tag: "Safety",
    body: "Every post and upload goes through a scanning pipeline before it is published. Connect your own scanners; the commercial ones are not part of the public code.",
  },
  {
    title: "Inside and outside, kept apart",
    tag: "Architecture",
    body: "Unscanned content from other networks stays in its own database and only reaches your members after it has been checked.",
  },
];

function WhatsIncluded() {
  return (
    <section className={clsx(styles.section, styles.cardSection)}>
      <div className={styles.container}>
        <div className={styles.secHead}>
          <span className={clsx(styles.eyebrow, styles.reveal)}>What ships in the box</span>
          <h2 className={clsx(styles.display, styles.reveal, styles.d1)}>
            A complete social network. Not just a starter kit.
          </h2>
          <p className={clsx(styles.lead, styles.reveal, styles.d2)}>
            When you fork WeCitizens Social you get the entire platform — feed,
            posts, profiles, follows, moderation, and admin tools. Stand up
            your own brand and your own community.
          </p>
        </div>
        <div className={styles.cardGrid}>
          {CARDS.map((c) => (
            <div key={c.title} className={clsx(styles.card, styles.reveal)}>
              <div className={styles.cardHead}>
                <h3 className={styles.cardTitle}>{c.title}</h3>
                <span className={clsx(styles.tagchip, c.primary && styles.tagchipRed)}>
                  {c.tag}
                </span>
              </div>
              <p className={styles.cardBody}>{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const REASONS = [
  {
    title: "No single owner.",
    body: (
      <>
        The code is public and the posts travel on open standards. Anyone
        can run a copy, so no one company holds the off switch.
      </>
    ),
  },
  {
    title: "Your members are reachable on day one.",
    body: (
      <>
        Posts flow in and out through networks people already use, instead
        of starting from an empty room.
      </>
    ),
  },
  {
    title: "The slow parts are already built.",
    body: (
      <>
        Feed building, ranking, accounts, media, database migrations, and
        the scan-before-publish pipeline are in the code.
      </>
    ),
  },
];

function WhyFork() {
  return (
    <section className={clsx(styles.section, styles.dark)}>
      <div className={styles.container}>
        <div className={styles.secHead}>
          <span className={clsx(styles.eyebrow, styles.onNavy, styles.reveal)}>
            Open code, open standards
          </span>
          <h2 className={clsx(styles.display, styles.reveal, styles.d1)}>
            Why fork instead of building from scratch.
          </h2>
          <p className={clsx(styles.lead, styles.leadOnNavy, styles.reveal, styles.d2)}>
            The hard parts are already wired up.
          </p>
        </div>
        <ul className={styles.bullets}>
          {REASONS.map((r) => (
            <li key={r.title} className={clsx(styles.bullet, styles.reveal)}>
              <div>
                <strong>{r.title}</strong>
                <p>{r.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className={clsx(styles.section, styles.cta)}>
      <div className={styles.container}>
        <div className={clsx(styles.starDivider, styles.reveal)}>★ ★ ★</div>
        <h2 className={clsx(styles.reveal, styles.d1)}>
          Stand up your own social network.
        </h2>
        <p className={clsx(styles.lead, styles.reveal, styles.d2)}>
          The code is licensed under MIT. Request access, fork it, and deploy on AWS
          or your own hardware.
        </p>
        <div className={clsx(styles.ctaActions, styles.reveal, styles.d3)}>
          <Link
            className={clsx(styles.btn, styles.btnSolid, styles.onNavy)}
            href="mailto:contactus@act3ai.com?subject=WeCitizens%20source%20access"
          >
            Request source access <Arrow />
          </Link>
          <Link
            className={clsx(styles.btn, styles.btnOutline, styles.onNavy)}
            to="/fork/license"
          >
            Read the license
          </Link>
        </div>
        <p className={clsx(styles.lead, styles.reveal, styles.d3)}>
          Every network you stand up widens the same movement — the one
          building at{" "}
          <a
            href="https://wethecitizens.io"
            target="_blank"
            rel="noopener noreferrer"
          >
            We The Citizens
          </a>
          . Open code, open protocols, no single owner.
        </p>
      </div>
    </section>
  );
}

export default function ForkOverview(): ReactNode {
  useScrollReveal();
  return (
    <Layout
      title="Your Social Network — Open Source Code"
      description="Run your own social network on WeCitizens Social's open source code. Feed, posts, profiles, open-network connections, and a moderation pipeline."
    >
      <main>
        <Hero />
        <WhatsIncluded />
        <WhyFork />
        <OpenSourceBackbones variant="alt" />
        <CTA />
      </main>
    </Layout>
  );
}
