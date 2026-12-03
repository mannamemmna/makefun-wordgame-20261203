// Word Loom — the hand-in program for make.fun. Node 22+, standard library only.
//
// The game lives in game/ as plain static files a desktop browser opens offline: no library, no
// network request, no build step. This program lays game/ and screenshots/ beside each other in
// the output directory and writes dossier.json with the vendored make.fun library, because that
// dossier is what the judge reads. Locally, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const target = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps (reference/gate.json). A dossier those caps would refuse is worthless,
// so the same numbers are applied here and the refusal is printed before anything is submitted.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy one directory of the entry into the output, if this checkout has it. */
function copyDir(name: string): void {
  const from = join(root, name);
  if (!existsSync(from)) return;
  mkdirSync(join(target, name), { recursive: true });
  cpSync(from, join(target, name), { recursive: true });
}

mkdirSync(target, { recursive: true });
copyDir('game');
copyDir('screenshots');

try {
  const dossier = buildDossier(target, CAPS);
  writeFileSync(join(target, 'dossier.json'), dossier);
  console.log(`main.ts: dossier.json written into ${target} (${dossier.length} bytes)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
