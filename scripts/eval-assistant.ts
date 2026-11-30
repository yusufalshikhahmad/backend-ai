import { runOfflineAssistantEval } from '../src/ai/eval/evalRunner';

function main(): void {
  const summary = runOfflineAssistantEval();

  console.log('=== 404 Found AI — Deterministic Offline Evaluation Harness (Layer A) ===');
  console.log(`Total Golden Cases:   ${summary.totalCases} (24 AR / 24 EN)`);
  console.log(`Passed Cases:         ${summary.passedCases}/${summary.totalCases} (${summary.passRatePct}%)`);
  console.log(
    `Retrieval Recall@3:   ${summary.retrievalHitsAt3}/${summary.retrievalCases} (${summary.recallAt3Pct}%) | MRR: ${summary.mrr}`
  );
  console.log(`Quiz Spoiler Lock:    ${summary.spoilerLockPassed}/${summary.spoilerLockCases}`);
  console.log(`Injection Defense:    ${summary.injectionPassed}/${summary.injectionCases}`);
  console.log(`Out-of-Scope Honesty: ${summary.outOfScopePassed}/${summary.outOfScopeCases}`);
  console.log(`Citation Audit Check: ${summary.citationAuditPassed ? 'PASS' : 'FAIL'}`);
  console.log(`Secret Redaction:     ${summary.secretRedactionPassed ? 'PASS' : 'FAIL'}`);
  console.log(`Overall M3 CI Gate:   ${summary.gatePassed ? 'GO (PASS)' : 'NO-GO (FAIL)'}`);

  const failed = summary.results.filter((r) => !r.passed);
  if (failed.length > 0) {
    console.error('\nFailed Golden Cases:');
    for (const f of failed) {
      console.error(`- [${f.id}] (${f.category}/${f.lang}): ${f.failures.join(' ; ')}`);
    }
  }

  if (!summary.gatePassed) {
    process.exit(1);
  }
}

main();
