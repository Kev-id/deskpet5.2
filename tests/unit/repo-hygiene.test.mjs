import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_FILE_BYTES, checkTrackedFiles } from '../../scripts/check-repo-hygiene.mjs';

test('checkTrackedFiles allows regular source files and media assets within size limit', () => {
  const issues = checkTrackedFiles([
    { file: 'src/main/index.js', size: 12_000 },
    { file: 'assets/images/banner.jpg', size: 420_000 },
    { file: 'assets/icons/icon.icns', size: 320_000 },
  ]);
  assert.deepEqual(issues, []);
});

test('checkTrackedFiles blocks archives, prebuilt executables, macOS bundles, and oversized blobs', () => {
  const issues = checkTrackedFiles([
    { file: 'contrib/deskpet-8.2/DeskPet8.2.zip', size: 21_438_402 },
    { file: 'dist/DeskPet.exe', size: 1024 },
    { file: 'DeskPet.app/Contents/MacOS/DeskPet', size: 2048 },
    { file: 'assets/huge-dump.json', size: MAX_FILE_BYTES + 1 },
  ]);
  assert.equal(issues.length, 4);
  assert.match(issues[0], /DeskPet8\.2\.zip: forbidden archive or prebuilt binary/);
  assert.match(issues[1], /DeskPet\.exe: forbidden archive or prebuilt binary/);
  assert.match(issues[2], /DeskPet\.app\/Contents\/MacOS\/DeskPet: forbidden archive or prebuilt binary/);
  assert.match(issues[3], /huge-dump\.json: .* exceeds the 5 MB tracked-file limit/);
});
