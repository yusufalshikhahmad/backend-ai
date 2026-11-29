import { LocalizedText } from '../types/academy';

/**
 * Pure deterministic engineering math for the 4 M2 (M1.3) Deep AI Systems Simulators:
 * 1. VRAM & KV-Cache Calculator (LLM Serving / AIB-100, AIB-203, AIB-304)
 * 2. 2D Vector & Hybrid RAG Space (Cosine vs BM25 + Reranker / AIB-110, AIB-302)
 * 3. Bilingual BPE Tokenization & Softmax Attention Lens (AIB-203)
 * 4. FastAPI Async Event Loop vs Blocking Sync Timeline (AIB-301)
 */

// ---------------------------------------------------------------------------
// 1. VRAM & KV-Cache Simulator
// ---------------------------------------------------------------------------

export type LlmModelPresetId = '7b' | '13b' | '34b' | '70b';
export type QuantizationPrecision = 'fp16' | 'int8' | 'int4';
export type GpuPresetId = 'rtx4090_24' | 'l4_24' | 'a100_80' | 'h100_80';

export interface LlmArchitectureSpec {
  id: LlmModelPresetId;
  label: string;
  paramsBillions: number;
  layers: number;
  kvHeads: number; // GQA KV heads
  headDim: number;
}

export interface GpuSpec {
  id: GpuPresetId;
  label: string;
  vramGb: number;
  bandwidthGbS: number;
}

export const LLM_MODEL_PRESETS: Record<LlmModelPresetId, LlmArchitectureSpec> = {
  '7b': { id: '7b', label: 'Llama-3 / Mistral 8B', paramsBillions: 8, layers: 32, kvHeads: 8, headDim: 128 },
  '13b': { id: '13b', label: 'Llama-2 13B', paramsBillions: 13, layers: 40, kvHeads: 40, headDim: 128 },
  '34b': { id: '34b', label: 'CodeLlama / Qwen 32B', paramsBillions: 32, layers: 64, kvHeads: 8, headDim: 128 },
  '70b': { id: '70b', label: 'Llama-3 70B', paramsBillions: 70, layers: 80, kvHeads: 8, headDim: 128 },
};

export const GPU_PRESETS: Record<GpuPresetId, GpuSpec> = {
  rtx4090_24: { id: 'rtx4090_24', label: 'NVIDIA RTX 4090 (24 GB)', vramGb: 24, bandwidthGbS: 1008 },
  l4_24: { id: 'l4_24', label: 'NVIDIA L4 Cloud (24 GB)', vramGb: 24, bandwidthGbS: 300 },
  a100_80: { id: 'a100_80', label: 'NVIDIA A100 SXM (80 GB)', vramGb: 80, bandwidthGbS: 2039 },
  h100_80: { id: 'h100_80', label: 'NVIDIA H100 SXM (80 GB)', vramGb: 80, bandwidthGbS: 3350 },
};

export interface VramBreakdownResult {
  weightsGb: number;
  kvCacheGb: number;
  activationsGb: number;
  totalGb: number;
  gpuVramGb: number;
  utilizationPct: number;
  headroomGb: number;
  status: 'safe' | 'tight' | 'oom';
  estTokensPerSec: number;
}

export function computeVramBreakdown(params: {
  modelId: LlmModelPresetId;
  precision: QuantizationPrecision;
  contextLength: number;
  batchSize: number;
  gpuId: GpuPresetId;
}): VramBreakdownResult {
  const model = LLM_MODEL_PRESETS[params.modelId];
  const gpu = GPU_PRESETS[params.gpuId];
  const bytesPerParam = params.precision === 'fp16' ? 2.0 : params.precision === 'int8' ? 1.05 : 0.55;
  // KV-Cache stays FP16 (2 bytes) by default unless FP8 KV is explicitly enabled; standard serving uses FP16 KV
  const kvBytes = 2;

  const weightsGb = Number((model.paramsBillions * bytesPerParam).toFixed(2));
  // KV Cache bytes = 2 (K & V) * layers * kvHeads * headDim * contextLength * batchSize * kvBytes
  const kvTotalBytes =
    2 * model.layers * model.kvHeads * model.headDim * params.contextLength * params.batchSize * kvBytes;
  const kvCacheGb = Number((kvTotalBytes / 1e9).toFixed(2));
  // CUDA runtime + activations buffer scales modestly with batch and model width
  const activationsGb = Number((0.8 + 0.03 * model.paramsBillions + 0.14 * params.batchSize).toFixed(2));

  const totalGb = Number((weightsGb + kvCacheGb + activationsGb).toFixed(2));
  const utilizationPct = Math.round((totalGb / gpu.vramGb) * 100);
  const headroomGb = Number((gpu.vramGb - totalGb).toFixed(2));

  const status: VramBreakdownResult['status'] =
    totalGb > gpu.vramGb ? 'oom' : utilizationPct >= 85 ? 'tight' : 'safe';

  // Memory-bandwidth bound decode throughput estimate (tokens/s across batch)
  const estTokensPerSec =
    status === 'oom'
      ? 0
      : Math.max(
          4,
          Math.round(((gpu.bandwidthGbS * 0.65) / Math.max(1, weightsGb + kvCacheGb * 0.25)) * Math.sqrt(params.batchSize))
        );

  return {
    weightsGb,
    kvCacheGb,
    activationsGb,
    totalGb,
    gpuVramGb: gpu.vramGb,
    utilizationPct,
    headroomGb,
    status,
    estTokensPerSec,
  };
}

// ---------------------------------------------------------------------------
// 2. 2D Vector & Hybrid RAG Space Simulator
// ---------------------------------------------------------------------------

export interface VectorDocPoint {
  id: string;
  title: LocalizedText;
  snippet: string;
  topic: 'security' | 'gpu' | 'rag' | 'python';
  /** Normalized semantic 2D vector coordinates in [-1, 1] */
  vec: [number, number];
  keywords: string[];
}

export const VECTOR_RAG_CORPUS: VectorDocPoint[] = [
  {
    id: 'doc-env-chmod',
    title: { ar: 'عزل مفاتيح .env وصلاحيات 600', en: '.env Secret Isolation & chmod 600' },
    snippet: 'Store OPENAI_API_KEY in .env, list .env in .gitignore, and restrict read access with chmod 600 / icacls.',
    topic: 'security',
    vec: [-0.82, 0.57],
    keywords: ['env', 'secret', 'chmod', 'icacls', 'api', 'key', 'gitignore', 'security'],
  },
  {
    id: 'doc-cuda-oom',
    title: { ar: 'حساب ذاكرة GPU وتجنب CUDA OOM', en: 'GPU VRAM & Avoiding CUDA OOM' },
    snippet: 'INT4 quantization halves weight footprint, while long context windows inflate KV-Cache VRAM linearly.',
    topic: 'gpu',
    vec: [0.86, 0.51],
    keywords: ['gpu', 'cuda', 'vram', 'oom', 'int4', 'quantization', 'kv', 'cache', 'memory'],
  },
  {
    id: 'doc-rag-hybrid',
    title: { ar: 'البحث الهجين: Cosine + BM25 + Reranker', en: 'Hybrid Search: Cosine + BM25 + Reranker' },
    snippet: 'Dense embeddings capture semantics while BM25 catches exact error codes like E503 or model IDs; a cross-encoder reranker refines Top-K.',
    topic: 'rag',
    vec: [0.35, -0.94],
    keywords: ['rag', 'hybrid', 'bm25', 'cosine', 'embedding', 'reranker', 'top-k', 'e503', 'chunk'],
  },
  {
    id: 'doc-rag-chunk',
    title: { ar: 'استراتيجية Chunk Overlap لمنع ضياع السياق', en: 'Chunk Overlap to Prevent Boundary Loss' },
    snippet: 'Using 10-20% token overlap preserves cross-sentence definitions and table headers during document ingestion.',
    topic: 'rag',
    vec: [0.62, -0.78],
    keywords: ['rag', 'chunk', 'overlap', 'boundary', 'context', 'ingestion', 'document'],
  },
  {
    id: 'doc-uv-venv',
    title: { ar: 'عزل بيئة Python بـ uv و lockfiles', en: 'Reproducible Python Envs with uv Lockfiles' },
    snippet: 'Pin dependencies in pyproject.toml and uv.lock so Docker builds and local Windows/Linux machines match exactly.',
    topic: 'python',
    vec: [-0.74, -0.67],
    keywords: ['python', 'uv', 'venv', 'lockfile', 'pyproject', 'docker', 'dependencies'],
  },
  {
    id: 'doc-error-e503',
    title: { ar: 'تشخيص رمز العطل E503 في بوابة الاستدلال', en: 'Debugging Exact Error Code E503 in Serving Gateway' },
    snippet: 'Error code E503 occurs when Ollama port 11434 or pgvector port 5432 rejects connections from the FastAPI gateway.',
    topic: 'gpu',
    vec: [0.55, 0.83],
    keywords: ['e503', '503', 'ollama', 'pgvector', 'port', 'fastapi', 'connection', 'refused'],
  },
];

export interface VectorRagPresetQuery {
  id: string;
  label: LocalizedText;
  queryText: string;
  vec: [number, number];
}

export const VECTOR_RAG_PRESET_QUERIES: VectorRagPresetQuery[] = [
  {
    id: 'q-semantic-memory',
    label: { ar: 'سؤال دلالي: لماذا تنفد ذاكرة البطاقة عند طول السياق؟', en: 'Semantic: Why does GPU memory blow up on long context?' },
    queryText: 'gpu memory long context kv cache',
    vec: [0.89, 0.45],
  },
  {
    id: 'q-exact-code',
    label: { ar: 'بحث برمز دقيق: سبب الخطأ E503 في خدمة الاستدلال', en: 'Exact code: Root cause of E503 in inference gateway' },
    queryText: 'E503 ollama connection refused',
    vec: [0.42, -0.65], // deliberately offset semantically toward RAG to show why BM25 catches exact code E503!
  },
  {
    id: 'q-secret-hygiene',
    label: { ar: 'أمن الخلفية: حماية مفاتيح API من التسريب في Git', en: 'Security: Protecting API keys from Git leaks' },
    queryText: 'protect api key gitignore env permissions',
    vec: [-0.85, 0.52],
  },
];

export interface ScoredRagPoint {
  doc: VectorDocPoint;
  cosineScore: number;
  bm25Score: number;
  hybridScore: number;
  rerankedScore: number;
}

export function cosineSimilarity2D(a: [number, number], b: [number, number]): number {
  const dot = a[0] * b[0] + a[1] * b[1];
  const magA = Math.hypot(a[0], a[1]);
  const magB = Math.hypot(b[0], b[1]);
  if (magA === 0 || magB === 0) return 0;
  return dot / (magA * magB);
}

export function computeHybridRagSpace(params: {
  queryId: string;
  /** alpha = 1.0 => pure Vector Cosine, alpha = 0.0 => pure BM25 lexical */
  denseAlpha: number;
  useReranker: boolean;
}): {
  query: VectorRagPresetQuery;
  ranked: ScoredRagPoint[];
} {
  const query =
    VECTOR_RAG_PRESET_QUERIES.find((q) => q.id === params.queryId) ?? VECTOR_RAG_PRESET_QUERIES[0];
  const alpha = Math.min(1, Math.max(0, params.denseAlpha));
  const queryTokens = query.queryText
    .toLowerCase()
    .split(/[^a-z0-9-]+/)
    .filter((t) => t.length >= 2);

  const scored: ScoredRagPoint[] = VECTOR_RAG_CORPUS.map((doc) => {
    // Normalize cosine [-1, 1] -> [0, 1] for hybrid blending
    const rawCos = cosineSimilarity2D(query.vec, doc.vec);
    const cosineScore = Number(((rawCos + 1) / 2).toFixed(3));

    // Lexical BM25-style exact keyword overlap with boost for exact uppercase/numeric codes like E503
    let lexicalHits = 0;
    for (const qt of queryTokens) {
      if (doc.keywords.includes(qt)) {
        lexicalHits += /\d/.test(qt) ? 2.2 : 1.0;
      } else if (doc.snippet.toLowerCase().includes(qt)) {
        lexicalHits += 0.6;
      }
    }
    const bm25Score = Number(Math.min(1, lexicalHits / Math.max(2, queryTokens.length * 0.9)).toFixed(3));
    const hybridScore = Number((alpha * cosineScore + (1 - alpha) * bm25Score).toFixed(3));

    // Cross-encoder reranker combines semantic + exact intent alignment
    const rerankedScore = params.useReranker
      ? Number(Math.min(1, hybridScore * 0.65 + Math.max(cosineScore, bm25Score) * 0.35 + (bm25Score > 0.5 ? 0.08 : 0)).toFixed(3))
      : hybridScore;

    return { doc, cosineScore, bm25Score, hybridScore, rerankedScore };
  });

  scored.sort((a, b) => b.rerankedScore - a.rerankedScore);
  return { query, ranked: scored };
}

// ---------------------------------------------------------------------------
// 3. Bilingual BPE Tokenization & Softmax Attention Lens
// ---------------------------------------------------------------------------

export interface TokenAnalysisResult {
  tokens: string[];
  tokenCount: number;
  charsPerToken: number;
  isArabicHeavy: boolean;
  /** Softmax probability distribution for candidate next tokens */
  nextTokenDistribution: Array<{
    token: string;
    logit: number;
    probPct: number;
    includedInTopP: boolean;
  }>;
  /** N x N self-attention weights (up to 6 tokens) */
  attentionTokens: string[];
  attentionMatrix: number[][];
}

const CANDIDATE_NEXT_LOGITS = [
  { token: 'FastAPI', logit: 4.2 },
  { token: 'PyTorch', logit: 3.5 },
  { token: 'Docker', logit: 2.9 },
  { token: 'Redis', logit: 2.1 },
  { token: 'pgvector', logit: 1.4 },
  { token: 'bash', logit: 0.6 },
];

export function computeTokenAttentionAnalysis(params: {
  text: string;
  temperature: number;
  topP: number;
}): TokenAnalysisResult {
  const cleaned = params.text.trim() || 'Build FastAPI RAG service';
  const arabicChars = (cleaned.match(/[\u0600-\u06FF]/g) ?? []).length;
  const isArabicHeavy = arabicChars > cleaned.length * 0.25;

  // Realistic educational BPE split:
  // English words split around ~4-6 chars/token; Arabic often splits into shorter 2-3 char subwords in English-centric BPE vocabularies.
  const rawWords = cleaned.split(/\s+/).filter(Boolean);
  const tokens: string[] = [];
  for (const w of rawWords) {
    const isArWord = /[\u0600-\u06FF]/.test(w);
    const stride = isArWord ? 2 : 5;
    if (w.length <= stride) {
      tokens.push(w);
    } else {
      for (let i = 0; i < w.length; i += stride) {
        const piece = w.slice(i, i + stride);
        tokens.push(i === 0 ? piece : `##${piece}`);
      }
    }
  }

  const tokenCount = Math.max(1, tokens.length);
  const charsPerToken = Number((cleaned.length / tokenCount).toFixed(2));

  // Softmax with temperature T
  const safeT = Math.max(0.1, Math.min(2.0, params.temperature));
  const scaled = CANDIDATE_NEXT_LOGITS.map((c) => Math.exp(c.logit / safeT));
  const sumExp = scaled.reduce((acc, v) => acc + v, 0);

  let cumulative = 0;
  const safeTopP = Math.max(0.1, Math.min(1.0, params.topP));
  const nextTokenDistribution = CANDIDATE_NEXT_LOGITS.map((c, idx) => {
    const prob = scaled[idx] / sumExp;
    const included = cumulative < safeTopP || idx === 0;
    cumulative += prob;
    return {
      token: c.token,
      logit: c.logit,
      probPct: Number((prob * 100).toFixed(1)),
      includedInTopP: included,
    };
  });

  // Deterministic causal self-attention matrix over first 5 tokens (lower-triangular causal mask)
  const attentionTokens = tokens.slice(0, 5);
  const attentionMatrix: number[][] = attentionTokens.map((tokI, i) => {
    const rawRow: number[] = [];
    for (let j = 0; j < attentionTokens.length; j++) {
      if (j > i) {
        rawRow.push(0); // causal mask: cannot attend to future tokens
      } else {
        const distDecay = 1 / (1 + (i - j) * 0.45);
        const selfBoost = i === j ? 1.25 : 1.0;
        const sharedBoost = tokI.length === attentionTokens[j].length ? 1.15 : 1.0;
        rawRow.push(Math.exp(distDecay * selfBoost * sharedBoost));
      }
    }
    const rowSum = rawRow.reduce((a, b) => a + b, 0) || 1;
    return rawRow.map((v, j) => (j > i ? 0 : Number((v / rowSum).toFixed(2))));
  });

  return {
    tokens,
    tokenCount,
    charsPerToken,
    isArabicHeavy,
    nextTokenDistribution,
    attentionTokens,
    attentionMatrix,
  };
}

// ---------------------------------------------------------------------------
// 4. FastAPI Async Event Loop vs Blocking Sync Timeline
// ---------------------------------------------------------------------------

export interface FastApiRequestSpan {
  id: string;
  startMs: number;
  waitMs: number;
  ioMs: number;
  endMs: number;
  status: '200 OK' | '504 Timeout';
  retried: boolean;
}

export interface FastApiSimulationResult {
  mode: 'sync_blocking' | 'async_nonblocking';
  spans: FastApiRequestSpan[];
  totalWallMs: number;
  p95LatencyMs: number;
  throughputReqPerSec: number;
  timedOutCount: number;
}

export function simulateFastApiEventLoop(params: {
  mode: 'sync_blocking' | 'async_nonblocking';
  concurrentRequests: number;
  upstreamLatencyMs: number;
  timeoutMs: number;
  retryOnce: boolean;
}): FastApiSimulationResult {
  const n = Math.max(1, Math.min(8, Math.round(params.concurrentRequests)));
  const ioMs = Math.max(50, Math.min(2000, Math.round(params.upstreamLatencyMs)));
  const timeoutMs = Math.max(100, Math.min(4000, Math.round(params.timeoutMs)));
  const cpuOverheadMs = 15;

  const spans: FastApiRequestSpan[] = [];
  let cursorMs = 0;

  for (let i = 0; i < n; i++) {
    const id = `REQ-${i + 1}`;
    if (params.mode === 'sync_blocking') {
      // Blocking time.sleep inside async def freezes the single event loop sequentially!
      const waitMs = cursorMs;
      const attemptDuration = cpuOverheadMs + ioMs;
      const firstTimedOut = waitMs + attemptDuration > timeoutMs;
      const retried = firstTimedOut && params.retryOnce && waitMs + attemptDuration + ioMs * 0.6 <= timeoutMs * 1.4;
      const effectiveExec = Math.min(attemptDuration, Math.max(cpuOverheadMs, timeoutMs - waitMs));
      const endMs = waitMs + (firstTimedOut ? Math.max(cpuOverheadMs, timeoutMs - waitMs) : attemptDuration);
      cursorMs = endMs;

      spans.push({
        id,
        startMs: 0,
        waitMs,
        ioMs: effectiveExec,
        endMs,
        status: firstTimedOut ? '504 Timeout' : '200 OK',
        retried,
      });
    } else {
      // Non-blocking await asyncio.sleep interleaves I/O on the event loop; only 15ms CPU scheduling staggered
      const waitMs = i * cpuOverheadMs;
      const execMs = ioMs + cpuOverheadMs;
      const rawEnd = waitMs + execMs;
      const timedOut = rawEnd > timeoutMs;
      spans.push({
        id,
        startMs: 0,
        waitMs,
        ioMs: timedOut ? Math.max(cpuOverheadMs, timeoutMs - waitMs) : execMs,
        endMs: timedOut ? timeoutMs : rawEnd,
        status: timedOut ? '504 Timeout' : '200 OK',
        retried: timedOut && params.retryOnce,
      });
    }
  }

  const totalWallMs = Math.max(1, ...spans.map((s) => s.endMs));
  const sortedLatencies = spans.map((s) => s.endMs).sort((a, b) => a - b);
  const p95Idx = Math.min(sortedLatencies.length - 1, Math.floor(sortedLatencies.length * 0.95));
  const p95LatencyMs = sortedLatencies[p95Idx] ?? 0;
  const okCount = spans.filter((s) => s.status === '200 OK').length;
  const throughputReqPerSec = Number(((okCount / totalWallMs) * 1000).toFixed(2));
  const timedOutCount = n - okCount;

  return {
    mode: params.mode,
    spans,
    totalWallMs,
    p95LatencyMs,
    throughputReqPerSec,
    timedOutCount,
  };
}
