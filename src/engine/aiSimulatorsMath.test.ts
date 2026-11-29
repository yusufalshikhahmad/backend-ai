import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeHybridRagSpace,
  computeTokenAttentionAnalysis,
  computeVramBreakdown,
  cosineSimilarity2D,
  simulateFastApiEventLoop,
} from './aiSimulatorsMath';

describe('M2 Deep AI Systems Simulators Math', () => {
  it('flags 70B FP16 as CUDA OOM on 24GB RTX 4090 and SAFE in INT4 on 80GB A100', () => {
    const oomCase = computeVramBreakdown({
      modelId: '70b',
      precision: 'fp16',
      contextLength: 8192,
      batchSize: 2,
      gpuId: 'rtx4090_24',
    });
    assert.equal(oomCase.status, 'oom');
    assert.equal(oomCase.estTokensPerSec, 0);
    assert.ok(oomCase.totalGb > 140);

    const safeCase = computeVramBreakdown({
      modelId: '70b',
      precision: 'int4',
      contextLength: 4096,
      batchSize: 1,
      gpuId: 'a100_80',
    });
    assert.equal(safeCase.status, 'safe');
    assert.ok(safeCase.totalGb < 80);
    assert.ok(safeCase.estTokensPerSec > 0);
  });

  it('proves hybrid BM25 surfaces exact error code E503 where pure vector cosine misses it', () => {
    assert.equal(Math.round(cosineSimilarity2D([1, 0], [1, 0]) * 100), 100);
    assert.equal(Math.round(cosineSimilarity2D([1, 0], [0, 1]) * 100), 0);

    const pureDense = computeHybridRagSpace({
      queryId: 'q-exact-code',
      denseAlpha: 1.0,
      useReranker: false,
    });
    assert.notEqual(pureDense.ranked[0].doc.id, 'doc-error-e503');

    const hybridBm25 = computeHybridRagSpace({
      queryId: 'q-exact-code',
      denseAlpha: 0.25,
      useReranker: true,
    });
    assert.equal(hybridBm25.ranked[0].doc.id, 'doc-error-e503');
  });

  it('shows Arabic BPE token expansion vs English and enforces causal upper-triangle zeros', () => {
    const enRes = computeTokenAttentionAnalysis({
      text: 'Build FastAPI RAG service',
      temperature: 0.7,
      topP: 0.9,
    });
    const arRes = computeTokenAttentionAnalysis({
      text: 'بناء خدمة استرجاع سريعة',
      temperature: 0.7,
      topP: 0.9,
    });

    assert.equal(enRes.isArabicHeavy, false);
    assert.equal(arRes.isArabicHeavy, true);
    assert.ok(arRes.tokenCount > enRes.tokenCount, 'Arabic text should produce more subword tokens than short English');

    // Verify causal mask: upper triangle (j > i) must be strictly 0
    for (let i = 0; i < arRes.attentionMatrix.length; i++) {
      for (let j = i + 1; j < arRes.attentionMatrix[i].length; j++) {
        assert.equal(arRes.attentionMatrix[i][j], 0);
      }
    }
  });

  it('shows async non-blocking FastAPI drastically outperforms sync blocking under concurrent I/O', () => {
    const syncRes = simulateFastApiEventLoop({
      mode: 'sync_blocking',
      concurrentRequests: 6,
      upstreamLatencyMs: 300,
      timeoutMs: 1200,
      retryOnce: false,
    });
    const asyncRes = simulateFastApiEventLoop({
      mode: 'async_nonblocking',
      concurrentRequests: 6,
      upstreamLatencyMs: 300,
      timeoutMs: 1200,
      retryOnce: false,
    });

    assert.ok(syncRes.timedOutCount > 0, 'Sync blocking should time out queued requests');
    assert.equal(asyncRes.timedOutCount, 0, 'Async non-blocking should complete all 6 requests before timeout');
    assert.ok(asyncRes.totalWallMs < syncRes.totalWallMs);
    assert.ok(asyncRes.throughputReqPerSec > syncRes.throughputReqPerSec);
  });
});
