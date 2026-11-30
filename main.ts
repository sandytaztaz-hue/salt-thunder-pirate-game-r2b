// main.ts — entrypoint for the Salt & Thunder make.fun entry.
// Copies game/ and screenshots/ into the output directory and writes the
// dossier.json the grader reads. Node 22 standard library only; no network,
// no secrets, no reading outside this repository.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const MAX_SHOT_BYTES = 262144;

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function checkScreenshots(shotsDir: string): void {
  const files = readdirSync(shotsDir).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort();
  if (files.length !== 4) throw new Error('expected 4 screenshots, found ' + files.length);
  for (const f of files) {
    const size = statSync(join(shotsDir, f)).size;
    if (size > MAX_SHOT_BYTES) throw new Error('screenshot ' + f + ' is ' + size + ' bytes, over the 262144 cap');
  }
}

function main(): void {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  const gameDir = join(repoRoot, 'game');
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(gameDir)) throw new Error('missing game/ directory');
  if (!existsSync(shotsDir)) throw new Error('missing screenshots/ directory');
  checkScreenshots(shotsDir);

  cpSync(gameDir, join(outDir, 'game'), { recursive: true });
  cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

  const dossier = buildDossier(repoRoot, {
    text_max_bytes: 1000000,
    screenshots: { max: 4, max_bytes: 262144 },
  });
  writeFileSync(join(outDir, 'dossier.json'), JSON.stringify(dossier, null, 2) + '\n');
}

main();
