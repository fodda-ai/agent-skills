#!/usr/bin/env node
// sync-skills-mirror.mjs - keep the top-level skills/ mirror identical to use-case-skills/.
//
// Why: `gh skill install` only discovers skills at skills/*/SKILL.md (it ignores symlinks), while
// `npx skills add` scans recursively. use-case-skills/ stays the source of truth (ClawHub and the
// QM git import read it). skills/ is a generated copy so both installers see the full set.
//
// Usage:
//   node scripts/sync-skills-mirror.mjs           # rewrite skills/ from use-case-skills/
//   node scripts/sync-skills-mirror.mjs --check   # exit 1 if skills/ differs from use-case-skills/

import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const src = path.join(root, 'use-case-skills');
const dst = path.join(root, 'skills');
const checkOnly = process.argv.includes('--check');

function listFiles(dir, base = dir, out = new Map()) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) listFiles(full, base, out);
    else if (entry.isFile()) out.set(path.relative(base, full), fs.readFileSync(full));
  }
  return out;
}

const want = listFiles(src);

if (checkOnly) {
  const have = fs.existsSync(dst) ? listFiles(dst) : new Map();
  const problems = [];
  for (const [rel, buf] of want) {
    if (!have.has(rel)) problems.push(`missing in skills/: ${rel}`);
    else if (!have.get(rel).equals(buf)) problems.push(`differs: ${rel}`);
  }
  for (const rel of have.keys()) if (!want.has(rel)) problems.push(`extra in skills/: ${rel}`);
  if (problems.length) {
    console.log(`FAIL: skills/ is out of sync with use-case-skills/ (${problems.length})`);
    for (const p of problems) console.log(`  ${p}`);
    console.log('fix: node scripts/sync-skills-mirror.mjs');
    process.exit(1);
  }
  console.log(`OK: skills/ mirrors use-case-skills/ (${want.size} files)`);
  process.exit(0);
}

fs.rmSync(dst, { recursive: true, force: true });
for (const [rel, buf] of want) {
  const target = path.join(dst, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, buf);
}
console.log(`wrote skills/ from use-case-skills/ (${want.size} files)`);
