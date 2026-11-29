import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMMAND_TRANSLATION_PAIRS,
  searchCommandPairs,
  getCommandPairsForLesson,
  getCrossOsCommandHint,
} from './commandTranslator';

test('COMMAND_TRANSLATION_PAIRS includes at least 16 complete bilingual Linux <-> PowerShell pairs', () => {
  assert.ok(COMMAND_TRANSLATION_PAIRS.length >= 16);
  for (const pair of COMMAND_TRANSLATION_PAIRS) {
    assert.ok(pair.id.length > 0);
    assert.ok(pair.linux.length > 0);
    assert.ok(pair.windowsPowerShell.length > 0);
    assert.ok(pair.concept.ar.trim().length > 0);
    assert.ok(pair.concept.en.trim().length > 0);
    assert.ok(pair.windowsNote.ar.trim().length > 0);
    assert.ok(pair.windowsNote.en.trim().length > 0);
  }
});

test('searchCommandPairs matches Linux commands, PowerShell cmdlets, and Arabic/English concepts', () => {
  const chmodResults = searchCommandPairs('chmod');
  assert.ok(chmodResults.some((p) => p.windowsPowerShell.toLowerCase().includes('icacls')));

  const psResults = searchCommandPairs('Select-String');
  assert.ok(psResults.some((p) => p.linux.toLowerCase().includes('grep')));

  const arResults = searchCommandPairs('البيئة');
  assert.ok(arResults.length >= 1);

  const emptyResults = searchCommandPairs('');
  assert.equal(emptyResults.length, COMMAND_TRANSLATION_PAIRS.length);
});

test('getCommandPairsForLesson filters relevant command pairs for AIB-100 lessons', () => {
  const l1Pairs = getCommandPairsForLesson('aib-100-linux-files-terminal');
  assert.ok(l1Pairs.some((p) => p.linux.startsWith('pwd')));
  assert.ok(l1Pairs.some((p) => p.linux.startsWith('mkdir')));

  const l3Pairs = getCommandPairsForLesson('aib-100-permissions-pipes-logs');
  assert.ok(l3Pairs.some((p) => p.linux.includes('chmod')));
  assert.ok(l3Pairs.some((p) => p.linux.includes('grep')));
});

test('getCrossOsCommandHint provides targeted Bash <-> PowerShell migration tips', () => {
  const bashInPs = getCrossOsCommandHint('chmod', 'powershell');
  assert.ok(bashInPs && bashInPs.includes('icacls'));

  const psInBash = getCrossOsCommandHint('Get-ChildItem', 'bash');
  assert.ok(psInBash && psInBash.includes('ls'));

  const unrelated = getCrossOsCommandHint('completelyunknowncmd', 'powershell');
  assert.equal(unrelated, null);
});
