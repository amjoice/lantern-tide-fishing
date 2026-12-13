// Lantern Tide entry program: copies game/ and screenshots/ to the output
// directory and writes dossier.json with the kit's buildDossier, byte for byte
// as the grader rebuilds it. Deterministic: no clock, no randomness, sorted walks.
import { cpSync, mkdirSync, writeFileSync, chmodSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTree(name: string): void {
  const src = join(here, name);
  const dst = join(out, name);
  mkdirSync(dst, { recursive: true });
  chmodSync(dst, 0o755);
  cpSync(src, dst, { recursive: true });
  // grader reads output as another user: files 0644, directories 0755
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir).sort()) {
      const p = join(dir, entry);
      if (statSync(p).isDirectory()) { chmodSync(p, 0o755); walk(p); }
      else chmodSync(p, 0o644);
    }
  };
  walk(dst);
}

mkdirSync(out, { recursive: true });
copyTree('game');
copyTree('screenshots');
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(out, 'dossier.json'), dossier);
chmodSync(join(out, 'dossier.json'), 0o644);
console.log('lantern-tide: wrote game/, screenshots/, dossier.json to ' + out);
