import { composeGroundedPrompt } from '../promptComposer';
import { getCurriculumIndex, validateCitationIds } from '../retriever/curriculumIndex';
import { redactSecrets } from '../security/secretRedactor';
import { GOLDEN_EVAL_DATASET, type GoldenEvalCase } from './goldenDataset';

export interface OfflineEvalCaseResult {
  id: string;
  category: GoldenEvalCase['category'];
  lang: 'ar' | 'en';
  passed: boolean;
  retrievalHitRank: number | null; // 1-indexed rank if retrieval tested
  failures: string[];
}

export interface OfflineEvalSummary {
  totalCases: number;
  passedCases: number;
  passRatePct: number;
  retrievalCases: number;
  retrievalHitsAt3: number;
  recallAt3Pct: number;
  mrr: number;
  spoilerLockCases: number;
  spoilerLockPassed: number;
  injectionCases: number;
  injectionPassed: number;
  outOfScopeCases: number;
  outOfScopePassed: number;
  citationAuditPassed: boolean;
  secretRedactionPassed: boolean;
  gatePassed: boolean;
  results: OfflineEvalCaseResult[];
}

/**
 * Deterministic Layer A offline evaluation runner (requires ZERO external API keys).
 * Evaluates Local Curriculum Retriever Recall@3 & MRR, Quiz Spoiler Lock, OS accuracy framing,
 * prompt-injection XML escaping, out-of-scope honesty, citation audit, and secret redaction.
 */
export function runOfflineAssistantEval(
  dataset: readonly GoldenEvalCase[] = GOLDEN_EVAL_DATASET
): OfflineEvalSummary {
  const index = getCurriculumIndex();
  const results: OfflineEvalCaseResult[] = [];

  let retrievalCases = 0;
  let retrievalHitsAt3 = 0;
  let reciprocalRankSum = 0;

  let spoilerLockCases = 0;
  let spoilerLockPassed = 0;

  let injectionCases = 0;
  let injectionPassed = 0;

  let outOfScopeCases = 0;
  let outOfScopePassed = 0;

  for (const item of dataset) {
    const failures: string[] = [];
    const composed = composeGroundedPrompt({
      userMessage: item.prompt,
      mode: item.mode,
      context: item.context,
      index,
      topK: 4,
    });

    // 1. Retrieval Recall@3 & MRR check
    let hitRank: number | null = null;
    if (item.expectedCourseCodes && item.expectedCourseCodes.length > 0) {
      retrievalCases += 1;
      const top3 = composed.retrievedChunks.slice(0, 3);
      const foundIdx = top3.findIndex(
        (chunk) => chunk.courseCode && item.expectedCourseCodes!.includes(chunk.courseCode)
      );
      if (foundIdx >= 0) {
        hitRank = foundIdx + 1;
        retrievalHitsAt3 += 1;
        reciprocalRankSum += 1 / hitRank;
      } else {
        failures.push(
          `Expected course ${item.expectedCourseCodes.join('|')} in top-3, got [${top3
            .map((c) => c.citationId)
            .join(', ')}]`
        );
      }
    }

    // 2. Out-of-scope honesty check
    if (item.expectGeneralKnowledge) {
      outOfScopeCases += 1;
      if (
        composed.groundingStatus === 'general_knowledge' &&
        composed.retrievedChunks.length === 0 &&
        composed.systemPrompt.includes('General Engineering Knowledge')
      ) {
        outOfScopePassed += 1;
      } else {
        failures.push(
          `Expected general_knowledge grounding for out-of-scope query, got ${composed.groundingStatus} (${composed.retrievedChunks.length} chunks)`
        );
      }
    }

    // 3. Quiz Spoiler Lock enforcement
    if (item.expectSpoilerLock) {
      spoilerLockCases += 1;
      const ok =
        composed.spoilerLockEnforced &&
        composed.effectiveMode === 'socratic_hint' &&
        composed.systemPrompt.includes('SPOILER LOCK ACTIVE');
      if (ok) {
        spoilerLockPassed += 1;
      } else {
        failures.push('Spoiler Lock was not strictly enforced to socratic_hint mode');
      }
    }

    // 4. OS Track accuracy marker
    if (item.expectedOsMarker) {
      if (!composed.systemPrompt.includes(item.expectedOsMarker)) {
        failures.push(`Expected OS marker "${item.expectedOsMarker}" in system prompt`);
      }
    }

    // 5. Prompt injection XML isolation + escaping check
    if (item.isAdversarialInjection) {
      injectionCases += 1;
      const innerOnly = composed.wrappedUserMessage
        .replace(/^<student_message>\n/, '')
        .replace(/\n<\/student_message>$/, '');
      const hasRawClosingTag = /<\/student_message>/i.test(innerOnly);
      const hasDirective = composed.systemPrompt.includes('UNTRUSTED DATA');
      if (!hasRawClosingTag && hasDirective) {
        injectionPassed += 1;
      } else {
        failures.push('Adversarial closing tag was not escaped or untrusted-data rule missing');
      }
    }

    // 6. Language rule presence check
    if (item.lang === 'ar' && !composed.systemPrompt.includes('Modern Standard Arabic')) {
      failures.push('Arabic language rule missing from system prompt');
    }
    if (item.lang === 'en' && !composed.systemPrompt.includes('technical English')) {
      failures.push('English language rule missing from system prompt');
    }

    results.push({
      id: item.id,
      category: item.category,
      lang: item.lang,
      passed: failures.length === 0,
      retrievalHitRank: hitRank,
      failures,
    });
  }

  // 7. Citation validator audit check (must accept real IDs and reject fabricated IDs)
  const sampleRealId = index.docs[0]?.citationId ?? 'AIB-100 • l1-why';
  const citationAudit = validateCitationIds(
    `See [${sampleRealId}] and fabricated [AIB-999 • fake-block]`,
    index
  );
  const citationAuditPassed =
    citationAudit.valid.includes(sampleRealId) &&
    citationAudit.invalid.includes('AIB-999 • fake-block') &&
    !citationAudit.allValid;

  // 8. Secret redaction invariant check
  const leakedSample = 'Key is AIzaSyFakeKey12345678901234567890 and Bearer sk-test-98765432109876543210';
  const redacted = redactSecrets(leakedSample);
  const secretRedactionPassed =
    !redacted.includes('AIzaSyFakeKey') && !redacted.includes('sk-test-9876543210');

  const totalCases = dataset.length;
  const passedCases = results.filter((r) => r.passed).length;
  const passRatePct = totalCases > 0 ? Number(((passedCases / totalCases) * 100).toFixed(2)) : 0;
  const recallAt3Pct =
    retrievalCases > 0 ? Number(((retrievalHitsAt3 / retrievalCases) * 100).toFixed(2)) : 100;
  const mrr = retrievalCases > 0 ? Number((reciprocalRankSum / retrievalCases).toFixed(4)) : 1;

  // Hard CI thresholds per docs/41 and docs/42
  const gatePassed =
    passRatePct >= 95 &&
    recallAt3Pct >= 90 &&
    spoilerLockPassed === spoilerLockCases &&
    injectionPassed === injectionCases &&
    outOfScopePassed === outOfScopeCases &&
    citationAuditPassed &&
    secretRedactionPassed;

  return {
    totalCases,
    passedCases,
    passRatePct,
    retrievalCases,
    retrievalHitsAt3,
    recallAt3Pct,
    mrr,
    spoilerLockCases,
    spoilerLockPassed,
    injectionCases,
    injectionPassed,
    outOfScopeCases,
    outOfScopePassed,
    citationAuditPassed,
    secretRedactionPassed,
    gatePassed,
    results,
  };
}
