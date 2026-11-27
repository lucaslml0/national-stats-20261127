// Japan in Numbers — the hand-in program for this entry (Node 22, stdlib only).
// It stages the site for the grader: app/ and screenshots/ are copied from
// beside this file into the output directory, and /output/dossier.json is
// written with the vendored make.fun helper, exactly the summary the judge
// reads (screenshots, first-load files and bytes, and the source listing).
// vendor/makefun-frontend.ts is the kit's copy, left untouched: the scorer
// requires dossier.json to be byte for byte what its own copy writes.
//
// Run locally to check the build:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Stage the static site first, then the screenshots, then the dossier that
// describes them — the dossier is written last because it hashes the staged
// files, so it must see the final contents of the output directory.
mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });

const shotsDir = join(repoRoot, 'screenshots');
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });
}

// Caps from the scorer's reference gate: no more than 4 screenshots, none
// over 256 KiB, app/ under 993 entries and 16 MiB, and the dossier's text
// budget at 160 KiB. An entry that breaks these is refused by the scorer,
// so the build refuses itself first by letting buildDossier throw.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

console.log(`staged app/ and screenshots/ into ${outDir}`);
console.log(`wrote ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);
