import React from "react";
import Head from "@docusaurus/Head";
import Link from "@docusaurus/Link";
import { Redirect } from "@docusaurus/router";
import useBaseUrl from "@docusaurus/useBaseUrl";
import useIsBrowser from "@docusaurus/useIsBrowser";
import Layout from "@theme/Layout";

/** An old address that now lives at `to`: goes there at once, with or without JavaScript. */
export default function MovedTo({ to, title }: { to: string; title: string }) {
  const url = useBaseUrl(to);
  if (useIsBrowser()) return <Redirect to={url} />;
  return (
    <Layout title={title}>
      <Head>
        <meta httpEquiv="refresh" content={`0; url=${url}`} />
        <meta name="robots" content="noindex" />
      </Head>
      <main className="container margin-vert--lg">
        <p>
          This page is now part of our <Link to={to}>{title}</Link>.
        </p>
      </main>
    </Layout>
  );
}
