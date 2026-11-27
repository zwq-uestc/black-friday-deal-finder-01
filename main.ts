// Hand-in script for the black-friday-deal-finder-01 bounty.
//
// The product is the site in app/ — plain static files a browser opens at app/index.html (ES modules, CSS, no build
// step, nothing fetched at run time) — plus the captures of it running in screenshots/. This code is only the
// packaging step around it: mirror those two folders into the hand-in directory and write dossier.json, the text the
// judge reads, using the vendored make.fun helper. Leave vendor/makefun-frontend.ts exactly as it is: the scorer
// regenerates the dossier with its own copy of that file and requires our bytes to match.
//
// The hand-in directory is /output inside the scorer's container; elsewhere MAKEFUN_OUTPUT_DIR names it:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// To look at the site, serve it with `node serve.ts` and open http://localhost:8080.

import { cpSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-frontend.ts';

/** This file's own directory: app/, screenshots/ and vendor/ all sit beside it. */
const PROJECT_ROOT = fileURLToPath(new URL('.', import.meta.url));

/** Where the entry is assembled: the scorer's /output, or MAKEFUN_OUTPUT_DIR when set (a relative one from here). */
const HANDIN_DIR = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

/**
 * The limits the scorer's gate.json applies, passed to buildDossier so this script refuses the same input the scorer
 * would rather than hand in a dossier it then rejects. Only text_max_bytes shapes the bytes; the rest are thresholds:
 * at most 4 screenshots of 256 KiB each, and an app/ of at most 993 files and directories totalling 16 MiB.
 */
const GATE_LIMITS = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  app_max_files: 993,
  app_max_bytes: 16_777_216,
};

/**
 * Copy one folder of the project into the hand-in directory with everything inside it. A folder already there is
 * merged into, so running this script twice is harmless.
 */
function handInFolder(name: string): void {
  const source = join(PROJECT_ROOT, name);
  if (!statSync(source, { throwIfNoEntry: false })?.isDirectory()) {
    throw new Error(`${name}/: no such folder beside main.ts, and the entry hands it in`);
  }
  const target = join(HANDIN_DIR, name);
  mkdirSync(target, { recursive: true });
  cpSync(source, target, { recursive: true });
}

/** Put the site, its screenshots and the dossier that describes them into the hand-in directory. */
function assembleHandIn(): void {
  mkdirSync(HANDIN_DIR, { recursive: true });
  handInFolder('app');
  handInFolder('screenshots');

  // Read back the copied tree, not the project's, so the dossier describes exactly what is handed in.
  const dossier = buildDossier(HANDIN_DIR, GATE_LIMITS);
  writeFileSync(join(HANDIN_DIR, 'dossier.json'), dossier);

  process.stdout.write(`hand-in ready at ${HANDIN_DIR}\n` + `  app/ and screenshots/ copied, dossier.json ${dossier.length} bytes\n`);
}

try {
  assembleHandIn();
} catch (error) {
  const reason = error instanceof Error ? error.message : String(error);
  const cap = error instanceof DossierError && error.limit !== null ? ` (cap: ${error.limit})` : '';
  process.stderr.write(`main.ts: ${reason}${cap}\n`);
  process.exitCode = 1;
}
