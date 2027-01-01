import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const MAX_FILE_BYTES = 5 * 1024 * 1024;

export const BANNED_EXTENSIONS = new Set([
  '.zip', '.7z', '.rar', '.tar', '.gz', '.tgz', '.xz', '.bz2',
  '.exe', '.msi', '.dmg', '.pkg', '.deb', '.rpm', '.appimage',
  '.dll', '.so', '.dylib', '.bin',
]);

export function checkTrackedFiles(entries) {
  const issues = [];
  for (const { file, size } of entries) {
    const normalized = file.replace(/\\/g, '/');
    const lower = normalized.toLowerCase();
    const ext = path.posix.extname(lower);
    if (BANNED_EXTENSIONS.has(ext) || lower.includes('.app/contents/macos/')) {
      issues.push(
        `${normalized}: forbidden archive or prebuilt binary (commit unpacked source instead; release binaries belong in GitHub Releases built by CI)`
      );
      continue;
    }
    if (size > MAX_FILE_BYTES) {
      const mb = (size / (1024 * 1024)).toFixed(2);
      issues.push(
        `${normalized}: ${mb} MB exceeds the ${(MAX_FILE_BYTES / (1024 * 1024)).toFixed(0)} MB tracked-file limit`
      );
    }
  }
  return issues;
}

function runCli() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const raw = execFileSync('git', ['ls-files', '-z'], { cwd: root });
  const files = raw.toString('utf8').split('\0').filter(Boolean);
  const entries = files
    .map((file) => {
      const full = path.join(root, file);
      return fs.existsSync(full) ? { file, size: fs.statSync(full).size } : null;
    })
    .filter(Boolean);

  const issues = checkTrackedFiles(entries);
  if (issues.length > 0) {
    console.error('Repository hygiene check failed:');
    for (const issue of issues) console.error(`  - ${issue}`);
    process.exit(1);
  }
  console.log(`Repository hygiene OK: ${entries.length} tracked files checked.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli();
}
