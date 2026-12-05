// Writes the changelog section for a new release.
//
// Usage: node scripts/changelog.mjs <new-version>
//
// It reads the commit titles on the current branch since the last v* tag,
// sorts them into sections by their prefix (feat:, fix:, anything else),
// puts the new section at the top of CHANGELOG.md, and also writes the same
// section to release-notes.md for the GitHub Release body.
//
// Squash-merged pull requests give one commit title each, like
// "feat: add senior fares (#4)", so each PR becomes one changelog line.

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const version = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(version || '')) {
  console.error('Usage: node scripts/changelog.mjs <major.minor.patch>');
  process.exit(1);
}

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

let range = 'HEAD';
try {
  const lastTag = git('describe', '--tags', '--abbrev=0', '--match', 'v*');
  range = `${lastTag}..HEAD`;
} catch {
  // No earlier release tag: use the whole history.
}

const titles = git('log', range, '--no-merges', '--pretty=format:%s')
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('chore(release)'));

const sections = { Added: [], Fixed: [], Changed: [] };
for (const title of titles) {
  const match = title.match(/^(\w+)(\([^)]*\))?!?:\s*(.+)$/);
  const kind = match ? match[1].toLowerCase() : '';
  const text = match ? match[3] : title;
  const line = text.charAt(0).toUpperCase() + text.slice(1);
  if (kind === 'feat') sections.Added.push(line);
  else if (kind === 'fix') sections.Fixed.push(line);
  else sections.Changed.push(line);
}

const date = new Date().toISOString().slice(0, 10);
let body = '';
for (const [name, lines] of Object.entries(sections)) {
  if (lines.length > 0) {
    body += `### ${name}\n\n${lines.map((l) => `- ${l}`).join('\n')}\n\n`;
  }
}
if (!body) {
  body = '### Changed\n\n- Maintenance release\n\n';
}

const section = `## [${version}] - ${date}\n\n${body}`;
writeFileSync('release-notes.md', body);

const marker = '<!-- new releases go below this line -->';
const changelog = readFileSync('CHANGELOG.md', 'utf8');
if (!changelog.includes(marker)) {
  console.error(`CHANGELOG.md is missing the line: ${marker}`);
  process.exit(1);
}
writeFileSync('CHANGELOG.md', changelog.replace(marker, `${marker}\n\n${section.trimEnd()}`));

console.log(section);
