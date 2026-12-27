// Publishes the version numbers and the exact source text of the two legal documents beside their pages:
//   /consumer/terms.yaml   + /consumer/license.mdx
//   /consumer/privacy.yaml + /consumer/privacy.mdx
// The apps read all four and use a version only when the sha256 in the yaml is that of the text they got.
import fs from 'node:fs';
import path from 'node:path';
import {PUBLISHED_FILES} from '../scripts/legal_versions.mjs';

export default function legalSource({siteDir}) {
  return {
    name: 'legal-source',
    async postBuild({outDir}) {
      for (const file of PUBLISHED_FILES)
        fs.copyFileSync(path.join(siteDir, 'site/pages/consumer', file), path.join(outDir, 'consumer', file));
    },
  };
}
