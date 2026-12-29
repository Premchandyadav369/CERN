/**
 * Automated UI Integrity Guard (`npm run verify:ui`).
 * Prevents Tailwind CSS v3.4 silent utility drops (invalid arbitrary opacity modifiers
 * like `/92`, `/98`, invalid `backdrop-blur-xs`, etc.) from shipping transparent UI.
 */
import fs from 'node:fs';
import path from 'node:path';

const VALID_OPACITIES = new Set([
  '0','5','10','15','20','25','30','35','40','45','50',
  '55','60','65','70','75','80','85','90','95','100',
]);
const BAD_BLUR_REGEX = /\bbackdrop-blur-(xs|2xs)\b/g;
const COLOR_OPACITY_REGEX = /\b(?:bg|text|border|from|via|to|ring|shadow)-[a-zA-Z0-9[\]#-]+?\/([0-9]+)\b/g;

const issues = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(tsx|ts)$/.test(entry.name)) {
      const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
      lines.forEach((line, idx) => {
        for (const m of line.matchAll(COLOR_OPACITY_REGEX)) {
          const token = m[0];
          const prefix = token.split('/')[0];
          const op = m[1];
          if (!VALID_OPACITIES.has(op) && !/^[0-9]+$/.test(prefix)) {
            issues.push(`${full}:${idx + 1} invalid Tailwind v3 opacity modifier "${token}"`);
          }
        }
        for (const m of line.matchAll(BAD_BLUR_REGEX)) {
          issues.push(`${full}:${idx + 1} invalid Tailwind v3 blur class "${m[0]}"`);
        }
        if (line.includes('next/font/google')) {
          issues.push(`${full}:${idx + 1} banned flaky "next/font/google" import (use self-hosted @fontsource/* instead)`);
        }
      });
    }
  }
}

walk(path.join(process.cwd(), 'apps', 'web', 'src'));

if (issues.length > 0) {
  console.error('[UI Integrity Guard] FAILED:');
  for (const msg of issues) console.error('  -', msg);
  process.exit(1);
}
console.log('[UI Integrity Guard] PASSED: Zero invalid Tailwind v3 opacity or blur classes found.');
