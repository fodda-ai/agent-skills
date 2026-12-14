#!/usr/bin/env node
// check-tool-names.mjs - fail if a skill names an MCP tool that the Fodda MCP does not have.
//
// Usage:
//   node scripts/check-tool-names.mjs <tools-manifest.json | https://...> [repo-root]
//
// Scans every `backticked` identifier in use-case-skills/**/SKILL.md and references/**/*.md.
//   - An identifier used as a call (`name(...)`) must be a tool in the manifest.
//   - A bare identifier (`name`) must be a manifest tool or a known field/parameter/output key.
//   - Names in RETIRED_TOOLS always fail, with the reason.
// The manifest is read from the path or URL given, never copied into this repo.

import fs from 'node:fs';
import path from 'node:path';

const [, , source, rootArg] = process.argv;
if (!source) {
  console.error('usage: node scripts/check-tool-names.mjs <tools-manifest.json | https://...> [repo-root]');
  process.exit(2);
}
const root = path.resolve(rootArg ?? '.');

// Tools the MCP no longer exposes. Kept here so a skill that still names one fails with a reason.
const RETIRED_TOOLS = new Map([
  ['verify_claim', 'retired from the MCP manifest; use search_statistics + get_evidence'],
  ['verify_market_claim', 'retired from the MCP manifest; use search_statistics + get_evidence'],
]);

// Response fields, parameters and status labels that look like identifiers but are not tools.
// Add a name here only after checking it is a field or parameter, not a tool.
const NON_TOOL_KEYS = new Set([
  'analyst_id', 'human_bridge', 'job_id', 'offering_key', 'on_request', 'payment_rails',
  'payment_required', 'pricing_url', 'published_price_usd', 'graphs_queried', 'signal_score',
  'signup_url', 'sources_cited', 'view_url',
]);

async function loadManifest(src) {
  if (/^https?:\/\//.test(src)) {
    const res = await fetch(src);
    if (!res.ok) throw new Error(`manifest fetch failed: HTTP ${res.status}`);
    return res.json();
  }
  return JSON.parse(fs.readFileSync(src, 'utf8'));
}

function walk(dir, match, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, match, out);
    else if (match(entry.name)) out.push(full);
  }
  return out;
}

const manifest = await loadManifest(source);
const tools = new Set((manifest.tools ?? []).map((t) => t.name));
if (tools.size === 0) {
  console.error(`FAIL: manifest at ${source} lists no tools`);
  process.exit(1);
}

const files = [
  ...walk(path.join(root, 'use-case-skills'), (n) => n === 'SKILL.md'),
  ...walk(path.join(root, 'references'), (n) => n.endsWith('.md')),
].sort();

const IDENT = /^([a-z][a-z0-9]*(?:_[a-z0-9]+)+)/;
const failures = [];
const seen = new Set();
let checked = 0;

for (const file of files) {
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, i) => {
    for (const m of line.matchAll(/`([^`\n]+)`/g)) {
      const span = m[1];
      const id = IDENT.exec(span);
      if (!id) continue;
      const name = id[1];
      const rest = span.slice(name.length);
      if (rest.startsWith('.') || rest.startsWith('/') || rest.startsWith('=')) continue; // file path, key path, or parameter
      const isCall = rest.startsWith('(');
      checked += 1;
      seen.add(name);
      const where = `${path.relative(root, file)}:${i + 1}`;
      if (RETIRED_TOOLS.has(name)) {
        failures.push(`${where}  \`${name}\` is retired: ${RETIRED_TOOLS.get(name)}`);
      } else if (isCall && !tools.has(name)) {
        failures.push(`${where}  \`${name}(...)\` is not a tool in the MCP manifest`);
      } else if (!isCall && !tools.has(name) && !NON_TOOL_KEYS.has(name)) {
        failures.push(`${where}  \`${name}\` is not a manifest tool and not a listed field; fix the name or classify it`);
      }
    }
  });
}

console.log(`manifest: ${source} (${tools.size} tools)`);
console.log(`files scanned: ${files.length}`);
console.log(`identifier references checked: ${checked}, distinct: ${seen.size}`);
if (failures.length) {
  console.log(`FAIL: ${failures.length} problem(s)`);
  for (const f of failures) console.log(`  ${f}`);
  process.exit(1);
}
console.log('OK: every tool named in the skills exists in the manifest');
