import { themes as prismThemes } from "prism-react-renderer";
import type { Config } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";

const config: Config = {
  title: "WeCitizens Social",
  tagline: "The social network citizens own",
  favicon: "img/favicon.ico",

  future: {
    v4: true,
  },

  url: process.env.SITE_URL || "https://m.wecitizens.social",
  baseUrl: process.env.BASE_URL || "/",

  organizationName: "ACT3ai",
  projectName: "docu_social_media",

  onBrokenLinks: "throw",

  staticDirectories: ["site/static"],

  i18n: {
    defaultLocale: "en",
    locales: ["en"],
  },

  headTags: [
    {
      // Who runs this site (every page). The network itself is wecitizens.social.
      tagName: "script",
      attributes: { type: "application/ld+json" },
      innerHTML: JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": "https://wecitizens.social/#organization",
            name: "WeCitizens Social",
            alternateName: "We The Citizens",
            url: "https://wecitizens.social/",
            logo: "https://wecitizens.social/img/android-chrome-512x512.png",
            parentOrganization: { "@type": "Organization", name: "ACT 3 AI, Inc." },
          },
          {
            "@type": "WebSite",
            "@id": "https://m.wecitizens.social/#website",
            name: "WeCitizens Social",
            url: "https://m.wecitizens.social/",
            inLanguage: "en",
            publisher: { "@id": "https://wecitizens.social/#organization" },
          },
        ],
      }),
    },
  ],

  // Ad click carry (pm/ad_click_carry.mdx): keep ?wtc_clid / ?wtc_ref from a tracked link and carry
  // them onto every link to the app. Inert for a visitor with no wtc_* parameter.
  // Self-hosted fonts (src/clientModules/fonts.js): no render-blocking third-party stylesheet.
  // embedded.js: the Ad Center shows the Terms page inside its own page; hide the site chrome there.
  clientModules: ['./src/clientModules/fonts.js', './src/clientModules/adClickCarry.js', './src/clientModules/embedded.js', './src/clientModules/tocFollow.js'],
  // Read by the client module through @generated/docusaurus.config.
  customFields: {
    // Test tracks only (pm/ad_click_carry.mdx): WTC_APP_BASE_URL=http://social.localhost:8000 rewrites
    // links to https://wecitizens.social onto the local app. Unset in production.
    wtcAppBaseUrl: process.env.WTC_APP_BASE_URL || '',
  },

  plugins: [
    [
      "@docusaurus/plugin-content-docs",
      {
        id: "videos",
        path: "site/videos",
        routeBasePath: "videos",
        sidebarPath: "./internal/sidebars-videos.ts",
      },
    ],
  ],

  presets: [
    [
      "classic",
      {
        docs: {
          path: "site/docs",
          sidebarPath: "./internal/sidebars.ts",
          editUrl: "https://github.com/ACT3ai/docu_social_media/tree/main/",
        },
        blog: {
          path: "site/blog",
          blogTitle: "Blog: News, Nostr Guides and Updates",
          blogDescription:
            "News, guides and updates from WeCitizens Social: the Nostr protocol, decentralized social media, and getting started.",
          showReadingTime: true,
          feedOptions: {
            type: ["rss", "atom"],
            xslt: true,
          },
          editUrl: "https://github.com/ACT3ai/docu_social_media/tree/main/",
          onInlineTags: "warn",
          onInlineAuthors: "warn",
          onUntruncatedBlogPosts: "warn",
        },
        pages: {
          path: "site/pages",
        },
        theme: {
          customCss: "./internal/css/custom.css",
        },
        // Thin listing pages and the alternate home design stay out of the sitemap.
        sitemap: {
          ignorePatterns: ["/blog/tags/**", "/blog/authors/**", "/blog/archive", "/home2", "/influencers/license/", "/influencers/privacy/"],
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: "img/wethecitizens-social-card-1200x630.jpg",
    metadata: [
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
    ],
    colorMode: {
      defaultMode: "light",
      disableSwitch: true,
      respectPrefersColorScheme: false,
    },
    announcementBar: {
      id: "wc-dateline",
      content:
        '<span class="wcDateline"><span>Est. 2026</span><span class="wcDatelineSep">★</span><span>Open-Protocol</span><span class="wcDatelineSep">★</span><span>Censorship-Resistant</span><span class="wcDatelineSep">★</span><span>Your Keys · Your Followers · Your Words</span></span>',
      backgroundColor: "#081628",
      textColor: "#A7B3C4",
      isCloseable: false,
    },
    navbar: {
      title: "WeCitizens Social",
      items: [
        { to: "/consumer", label: "Users (Citizens)", position: "left" },
        { to: "/influencers", label: "Influencers", position: "left" },
        { to: "/fork", label: "Your Social Network", position: "left" },
        {
          type: "docSidebar",
          docsPluginId: "videos",
          sidebarId: "videosSidebar",
          position: "left",
          label: "Videos",
        },
        {
          href: "https://wecitizens.social/login",
          label: "Log In",
          position: "right",
          className: "navbarLogin",
        },
        {
          href: "https://wecitizens.social/create-account",
          label: "Sign Up",
          position: "right",
          className: "navbarSignUp",
        },
      ],
    },
    footer: {
      style: "dark",
      links: [
        {
          title: "Users (Citizens)",
          items: [
            { label: "Terms", to: "/consumer/license" },
            { label: "Privacy", to: "/consumer/privacy" },
          ],
        },
        {
          title: "Influencers",
          items: [
            { label: "Terms", to: "/consumer/license" },
            { label: "Privacy", to: "/consumer/privacy" },
          ],
        },
        {
          title: "Your Social Network",
          items: [
            { label: "Terms", to: "/fork/license" },
            { label: "Privacy", to: "/fork/privacy" },
          ],
        },
        {
          title: "Ads and Copyright",
          items: [
            { label: "Political ad rules", to: "/consumer/ads/political" },
            { label: "Copyright agent", to: "/consumer/copyright" },
          ],
        },
        {
          title: "The Movement",
          items: [
            { label: "We The Citizens", href: "https://wethecitizens.io" },
            { label: "Source code", to: "/fork" },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} ACT3 AI, Inc.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
