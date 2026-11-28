// DealSieve entrypoint (Node 22, standard library only).
//
// What it does, nothing more:
//   1. Copies app/ (the static site) and screenshots/ (the captures) into
//      the output directory — $MAKEFUN_OUTPUT_DIR when set, /output else.
//   2. Writes dossier.json there, built by the kit's vendored
//      buildDossier, so the dossier is byte-for-byte what the scorer
//      computes from the same files.
//
// It runs twice in a fresh container with no network. Both runs must write
// identical bytes: copying files and building the dossier are both
// deterministic, so they do. No external program is called, no clock is
// read, no randomness is used.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// The scorer's caps for this bounty, from its gate: at most 4 screenshots
// of at most 256 KiB each, at most 993 files / 16 MiB under app/, and the
// dossier text capped at 160 KiB. Passing the same caps here makes this
// program fail exactly where the scorer would.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Start from a clean directory so a stale file can never leak into the
// output of one run and not the other.
if (existsSync(outDir)) rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

// app/ and screenshots/ sit next to this file in the repository.
const repoRoot = new URL(".", import.meta.url).pathname;
cpSync(join(repoRoot, "app"), join(outDir, "app"), { recursive: true });
cpSync(join(repoRoot, "screenshots"), join(outDir, "screenshots"), { recursive: true });

writeFileSync(join(outDir, "dossier.json"), buildDossier(outDir, CAPS));
console.log(`DealSieve entry written to ${outDir}`);
