// Publishes the version numbers and the exact source text of the two legal documents beside their pages:
//   /consumer/terms.yaml   + /consumer/license.mdx
//   /consumer/privacy.yaml + /consumer/privacy.mdx
// The apps read all four and use a version only when the sha256 in the yaml is that of the text they got.
// It also gives the homepage box (src/components/LegalHomeBox) when people last had to agree to each document.
import fs from 'node:fs';
import path from 'node:path';
import {agreeModified, DOCUMENTS, PUBLISHED_FILES} from '../scripts/legal_versions.mjs';

const PAGES = {terms: '/consumer/license', privacy: '/consumer/privacy'};

/** For the homepage box: {terms: {changed, url}, privacy: {changed, url}}. */
export function homeDocs(siteDir) {
  return Object.fromEntries(
    Object.entries(PAGES).map(([name, url]) => {
      const {yaml} = DOCUMENTS[name];
      return [name, {changed: agreeModified(fs.readFileSync(path.join(siteDir, 'site/pages/consumer', yaml), 'utf8'), yaml), url}];
    }),
  );
}

export default function legalSource({siteDir}) {
  return {
    name: 'legal-source',
    getPathsToWatch: () => Object.keys(PAGES).map((name) => path.join(siteDir, 'site/pages/consumer', DOCUMENTS[name].yaml)),
    async contentLoaded({actions}) {
      actions.setGlobalData(homeDocs(siteDir));
    },
    async postBuild({outDir}) {
      for (const file of PUBLISHED_FILES)
        fs.copyFileSync(path.join(siteDir, 'site/pages/consumer', file), path.join(outDir, 'consumer', file));
    },
  };
}
