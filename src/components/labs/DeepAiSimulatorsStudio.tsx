import React, { useState } from 'react';
import {
  Cpu,
  Radar,
  Sparkles,
  Activity,
  CheckCircle2,
  AlertTriangle,
  XOctagon,
  Sliders,
} from 'lucide-react';
import { Language } from '../../types/academy';
import {
  GPU_PRESETS,
  GpuPresetId,
  LLM_MODEL_PRESETS,
  LlmModelPresetId,
  QuantizationPrecision,
  VECTOR_RAG_PRESET_QUERIES,
  computeHybridRagSpace,
  computeTokenAttentionAnalysis,
  computeVramBreakdown,
  simulateFastApiEventLoop,
} from '../../engine/aiSimulatorsMath';

interface SimProps {
  lang: Language;
  onComplete?: () => void;
}

/**
 * 1. VRAM & KV-Cache Interactive Engineering Lab
 */
export const VramKvCacheLab: React.FC<SimProps> = ({ lang, onComplete }) => {
  const [modelId, setModelId] = useState<LlmModelPresetId>('70b');
  const [precision, setPrecision] = useState<QuantizationPrecision>('fp16');
  const [contextLength, setContextLength] = useState<number>(8192);
  const [batchSize, setBatchSize] = useState<number>(2);
  const [gpuId, setGpuId] = useState<GpuPresetId>('rtx4090_24');
  const [interacted, setInteracted] = useState(false);

  const touch = () => {
    if (!interacted) {
      setInteracted(true);
      onComplete?.();
    }
  };

  const res = computeVramBreakdown({ modelId, precision, contextLength, batchSize, gpuId });
  const maxBarGb = Math.max(res.gpuVramGb, res.totalGb);
  const weightsW = Math.min(100, (res.weightsGb / maxBarGb) * 100);
  const kvW = Math.min(100 - weightsW, (res.kvCacheGb / maxBarGb) * 100);
  const actW = Math.min(100 - weightsW - kvW, (res.activationsGb / maxBarGb) * 100);
  const gpuLimitPct = Math.min(100, (res.gpuVramGb / maxBarGb) * 100);

  const statusMeta =
    res.status === 'oom'
      ? {
          icon: <XOctagon className="h-4 w-4 shrink-0" />,
          color: 'var(--color-danger)',
          bg: 'var(--color-danger-bg)',
          label: lang === 'ar' ? 'CUDA OOM — الذاكرة غير كافية' : 'CUDA OOM — Exceeds VRAM',
        }
      : res.status === 'tight'
        ? {
            icon: <AlertTriangle className="h-4 w-4 shrink-0" />,
            color: 'var(--color-warning)',
            bg: 'var(--color-warning-bg)',
            label: lang === 'ar' ? 'حرج (>=85%) — هامش ضيق' : 'TIGHT (>=85%) — Low Headroom',
          }
        : {
            icon: <CheckCircle2 className="h-4 w-4 shrink-0" />,
            color: 'var(--color-success)',
            bg: 'var(--color-success-bg)',
            label: lang === 'ar' ? 'آمن (SAFE) — جاهز للتشغيل' : 'SAFE — Fits Comfortably',
          };

  return (
    <div data-testid="sim-vram-kv-cache" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Stage (7 cols) */}
      <div
        className="space-y-4 rounded-2xl border p-5 lg:col-span-7"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar' ? 'مختبر ميزانية VRAM وذاكرة KV-Cache' : 'LLM VRAM & KV-Cache Budget Lab'}
            </h3>
            <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar'
                ? 'لاحظ كيف يضاعف طول السياق وحجم الدفعة (Batch) ذاكرة KV-Cache خطياً، وكيف ينقذ التكميم INT4 البطاقة من CUDA OOM.'
                : 'Observe how context window and batch size grow KV-Cache linearly, and how INT4 quantization prevents CUDA OOM.'}
            </p>
          </div>
          <div
            data-testid="vram-status-badge"
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold"
            style={{ backgroundColor: statusMeta.bg, borderColor: statusMeta.color, color: statusMeta.color }}
          >
            {statusMeta.icon}
            <span>{statusMeta.label}</span>
          </div>
        </div>

        {/* Stacked Bar Chart with GPU Limit Marker */}
        <div className="space-y-2 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar' ? 'إجمالي الذاكرة المطلوبة' : 'Total Memory Required'}
            </span>
            <span className="ltr-isolate font-mono font-bold tabular-nums" style={{ color: statusMeta.color }}>
              {res.totalGb} GB / {res.gpuVramGb} GB ({res.utilizationPct}%)
            </span>
          </div>

          <div
            className="ltr-isolate relative h-10 w-full overflow-hidden rounded-xl border"
            style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
            role="img"
            aria-label={`VRAM breakdown: Weights ${res.weightsGb} GB, KV Cache ${res.kvCacheGb} GB, Activations ${res.activationsGb} GB against ${res.gpuVramGb} GB GPU limit`}
          >
            <div className="flex h-full w-full">
              <div
                className="flex items-center justify-center overflow-hidden text-[11px] font-bold text-white transition-all"
                style={{ width: `${weightsW}%`, backgroundColor: '#4338CA' }}
                title={`Weights: ${res.weightsGb} GB`}
              >
                {weightsW > 12 ? `${res.weightsGb}G` : ''}
              </div>
              <div
                className="flex items-center justify-center overflow-hidden text-[11px] font-bold text-slate-950 transition-all"
                style={{ width: `${kvW}%`, backgroundColor: '#22D3EE' }}
                title={`KV-Cache: ${res.kvCacheGb} GB`}
              >
                {kvW > 10 ? `${res.kvCacheGb}G` : ''}
              </div>
              <div
                className="flex items-center justify-center overflow-hidden text-[11px] font-bold text-slate-950 transition-all"
                style={{ width: `${actW}%`, backgroundColor: '#F59E0B' }}
                title={`Activations: ${res.activationsGb} GB`}
              />
            </div>

            {/* GPU Hardware Limit Line */}
            <div
              className="pointer-events-none absolute top-0 bottom-0 w-0.5"
              style={{
                left: `${gpuLimitPct}%`,
                backgroundColor: res.status === 'oom' ? '#EF4444' : '#10B981',
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#6366F1]" />
              {lang === 'ar' ? 'الأوزان (Weights)' : 'Weights'}: <strong className="tabular-nums">{res.weightsGb} GB</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#22D3EE]" />
              KV-Cache: <strong className="tabular-nums">{res.kvCacheGb} GB</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#F59E0B]" />
              {lang === 'ar' ? 'التنشيطات + CUDA' : 'Activations + CUDA'}:{' '}
              <strong className="tabular-nums">{res.activationsGb} GB</strong>
            </span>
          </div>
        </div>

        {/* Numeric Telemetry Strip */}
        <div className="grid grid-cols-3 gap-3 pt-1">
          <div
            className="rounded-xl border p-3"
            style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
          >
            <div className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              {lang === 'ar' ? 'هامش VRAM' : 'VRAM Headroom'}
            </div>
            <div
              className="ltr-isolate mt-1 font-mono text-base font-bold tabular-nums"
              style={{ color: res.headroomGb < 0 ? 'var(--color-danger)' : 'var(--color-success)' }}
            >
              {res.headroomGb >= 0 ? `+${res.headroomGb}` : res.headroomGb} GB
            </div>
          </div>
          <div
            className="rounded-xl border p-3"
            style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
          >
            <div className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              {lang === 'ar' ? 'سرعة التوليد التقديرية' : 'Est. Decode Throughput'}
            </div>
            <div className="ltr-isolate mt-1 font-mono text-base font-bold tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
              {res.estTokensPerSec} tok/s
            </div>
          </div>
          <div
            className="rounded-xl border p-3"
            style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
          >
            <div className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              {lang === 'ar' ? 'النموذج النشط' : 'Active Model'}
            </div>
            <div className="ltr-isolate mt-1 truncate font-mono text-xs font-semibold" style={{ color: 'var(--color-accent-text)' }}>
              {LLM_MODEL_PRESETS[modelId].label}
            </div>
          </div>
        </div>
      </div>

      {/* Controls (5 cols) */}
      <div
        className="space-y-4 rounded-2xl border p-5 lg:col-span-5"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
      >
        <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          <Sliders className="h-4 w-4" style={{ color: 'var(--color-accent-text)' }} />
          <span>{lang === 'ar' ? 'معاملات العتاد والتكميم' : 'Hardware & Quantization Controls'}</span>
        </div>

        {/* Model Preset */}
        <div className="space-y-1.5">
          <span className="block text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
            {lang === 'ar' ? 'حجم النموذج (Parameters)' : 'Model Size (Parameters)'}
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {(['7b', '13b', '34b', '70b'] as LlmModelPresetId[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setModelId(m);
                  touch();
                }}
                className="ltr-isolate min-h-[40px] rounded-lg border font-mono text-xs font-bold transition-colors"
                style={{
                  backgroundColor: modelId === m ? 'var(--color-action-primary)' : 'var(--color-surface-2)',
                  borderColor: modelId === m ? 'var(--color-action-primary)' : 'var(--color-border)',
                  color: modelId === m ? 'var(--color-action-primary-fg)' : 'var(--color-text-primary)',
                }}
              >
                {m.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Precision */}
        <div className="space-y-1.5">
          <span className="block text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
            {lang === 'ar' ? 'دقة الأوزان (Quantization)' : 'Weight Quantization'}
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(['fp16', 'int8', 'int4'] as QuantizationPrecision[]).map((p) => (
              <button
                key={p}
                type="button"
                data-testid={`vram-prec-${p}`}
                onClick={() => {
                  setPrecision(p);
                  touch();
                }}
                className="ltr-isolate min-h-[40px] rounded-lg border font-mono text-xs font-bold transition-colors"
                style={{
                  backgroundColor: precision === p ? 'var(--color-cyan)' : 'var(--color-surface-2)',
                  borderColor: precision === p ? 'var(--color-cyan)' : 'var(--color-border)',
                  color: precision === p ? '#090D16' : 'var(--color-text-primary)',
                }}
              >
                {p.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* GPU Target */}
        <div className="space-y-1.5">
          <label htmlFor="vram-gpu-select" className="block text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
            {lang === 'ar' ? 'البطاقة الرسومية المستهدفة (GPU)' : 'Target GPU Hardware'}
          </label>
          <select
            id="vram-gpu-select"
            value={gpuId}
            onChange={(e) => {
              setGpuId(e.target.value as GpuPresetId);
              touch();
            }}
            className="ltr-isolate min-h-[42px] w-full rounded-lg border px-3 font-mono text-xs"
            style={{
              backgroundColor: 'var(--color-surface-2)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          >
            {Object.values(GPU_PRESETS).map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>
        </div>

        {/* Context Length Slider */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="vram-ctx-slider" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar' ? 'طول السياق (Context Length)' : 'Context Length'}
            </label>
            <span className="ltr-isolate font-mono font-bold tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
              {contextLength.toLocaleString()} tokens
            </span>
          </div>
          <input
            id="vram-ctx-slider"
            type="range"
            min={2048}
            max={65536}
            step={2048}
            value={contextLength}
            onChange={(e) => {
              setContextLength(Number(e.target.value));
              touch();
            }}
            className="w-full accent-[#6366F1]"
          />
        </div>

        {/* Batch Size Slider */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="vram-batch-slider" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar' ? 'الطلبات المتزامنة (Batch Size)' : 'Concurrent Batch Size'}
            </label>
            <span className="ltr-isolate font-mono font-bold tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
              {batchSize} reqs
            </span>
          </div>
          <input
            id="vram-batch-slider"
            type="range"
            min={1}
            max={16}
            step={1}
            value={batchSize}
            onChange={(e) => {
              setBatchSize(Number(e.target.value));
              touch();
            }}
            className="w-full accent-[#22D3EE]"
          />
        </div>
      </div>
    </div>
  );
};

/**
 * 2. 2D Vector & Hybrid RAG Space (Cosine + BM25 + Cross-Encoder Reranker)
 */
export const VectorRagSpace2dLab: React.FC<SimProps> = ({ lang, onComplete }) => {
  const [queryId, setQueryId] = useState<string>(VECTOR_RAG_PRESET_QUERIES[1].id);
  const [denseAlpha, setDenseAlpha] = useState<number>(1.0);
  const [useReranker, setUseReranker] = useState<boolean>(false);
  const [interacted, setInteracted] = useState(false);

  const touch = () => {
    if (!interacted) {
      setInteracted(true);
      onComplete?.();
    }
  };

  const { query, ranked } = computeHybridRagSpace({ queryId, denseAlpha, useReranker });

  // Map [-1, 1] -> SVG [36..364] x [24..236]
  const toSvgX = (x: number) => 200 + x * 155;
  const toSvgY = (y: number) => 130 - y * 98;

  const topicColors: Record<string, string> = {
    security: '#F59E0B',
    gpu: '#22D3EE',
    rag: '#818CF8',
    python: '#10B981',
  };

  return (
    <div data-testid="sim-vector-rag-2d" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* 2D Vector Space Stage */}
      <div
        className="space-y-4 rounded-2xl border p-5 lg:col-span-7"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
      >
        <div>
          <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
            {lang === 'ar' ? 'فضاء المتجهات والبحث الهجين (Vector + BM25)' : '2D Vector & Hybrid RAG Space'}
          </h3>
          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            {lang === 'ar'
              ? 'جرّب استعلام رمز العطل E503 مع وزن Vector=100% ثم خفّض ألفا لإشراك BM25 وشاهد قفزة المستند الدقيق للمركز #1.'
              : 'Try the exact error code E503 query at 100% Dense Vector, then blend BM25 to watch the exact match jump to Rank #1.'}
          </p>
        </div>

        <div
          className="ltr-isolate overflow-hidden rounded-xl border p-2"
          style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
        >
          <svg
            viewBox="0 0 400 260"
            className="h-60 w-full"
            role="group"
            aria-label={lang === 'ar' ? 'فضاء تشابه المتجهات ثنائي الأبعاد' : '2D Vector Cosine Similarity Space'}
          >
            {/* Axes */}
            <line x1="20" y1="130" x2="380" y2="130" stroke="var(--color-border)" strokeDasharray="3 3" />
            <line x1="200" y1="16" x2="200" y2="244" stroke="var(--color-border)" strokeDasharray="3 3" />

            {/* Lines from Query to Top 2 Ranked */}
            {ranked.slice(0, 2).map((item, idx) => (
              <line
                key={`line-${item.doc.id}`}
                x1={toSvgX(query.vec[0])}
                y1={toSvgY(query.vec[1])}
                x2={toSvgX(item.doc.vec[0])}
                y2={toSvgY(item.doc.vec[1])}
                stroke={idx === 0 ? '#10B981' : '#818CF8'}
                strokeWidth={idx === 0 ? 2.2 : 1.3}
                strokeDasharray={idx === 0 ? undefined : '4 3'}
              />
            ))}

            {/* Document Points */}
            {ranked.map((item, rankIdx) => {
              const cx = toSvgX(item.doc.vec[0]);
              const cy = toSvgY(item.doc.vec[1]);
              const isTop = rankIdx === 0;
              return (
                <g key={item.doc.id}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isTop ? 10 : 7}
                    fill={topicColors[item.doc.topic]}
                    stroke={isTop ? '#10B981' : 'var(--color-surface-1)'}
                    strokeWidth={isTop ? 3 : 1.5}
                  />
                  <text
                    x={cx}
                    y={cy - 13}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontFamily="var(--font-mono)"
                    fill="var(--color-text-primary)"
                    fontWeight={isTop ? '700' : '500'}
                  >
                    #{rankIdx + 1} {item.doc.id.replace('doc-', '')}
                  </text>
                </g>
              );
            })}

            {/* Query Vector Marker (Diamond) */}
            <g transform={`translate(${toSvgX(query.vec[0])}, ${toSvgY(query.vec[1])})`}>
              <polygon points="0,-10 10,0 0,10 -10,0" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.5" />
              <text
                x="0"
                y="21"
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="var(--color-danger)"
              >
                QUERY
              </text>
            </g>
          </svg>
        </div>

        {/* Ranked Retrieval Table */}
        <div className="space-y-2">
          {ranked.slice(0, 4).map((item, idx) => (
            <div
              key={item.doc.id}
              data-testid={`rag-rank-${idx + 1}`}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs"
              style={{
                backgroundColor: idx === 0 ? 'var(--color-success-bg)' : 'var(--color-surface-2)',
                borderColor: idx === 0 ? 'var(--color-success)' : 'var(--color-border)',
              }}
            >
              <div className="min-w-0 flex-1">
                <span className="font-mono font-bold" style={{ color: idx === 0 ? 'var(--color-success)' : 'var(--color-text-muted)' }}>
                  #{idx + 1}{' '}
                </span>
                <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                  {item.doc.title[lang]}
                </span>
              </div>
              <div className="ltr-isolate flex items-center gap-3 font-mono text-[11px] tabular-nums">
                <span style={{ color: 'var(--color-text-secondary)' }}>Cos: {item.cosineScore.toFixed(2)}</span>
                <span style={{ color: 'var(--color-text-secondary)' }}>BM25: {item.bm25Score.toFixed(2)}</span>
                <strong style={{ color: idx === 0 ? 'var(--color-success)' : 'var(--color-accent-text)' }}>
                  Final: {item.rerankedScore.toFixed(2)}
                </strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div
        className="space-y-4 rounded-2xl border p-5 lg:col-span-5"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
      >
        <div className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          {lang === 'ar' ? 'اختر الاستعلام وضبط البحث الهجين' : 'Select Query & Hybrid Weights'}
        </div>

        <div className="space-y-2">
          {VECTOR_RAG_PRESET_QUERIES.map((q) => (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                setQueryId(q.id);
                touch();
              }}
              className="w-full rounded-xl border p-3 text-start text-xs transition-colors"
              style={{
                backgroundColor: queryId === q.id ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                borderColor: queryId === q.id ? 'var(--color-accent)' : 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              <div className="font-semibold">{q.label[lang]}</div>
              <div className="ltr-isolate mt-1 font-mono text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                &quot;{q.queryText}&quot;
              </div>
            </button>
          ))}
        </div>

        <div className="space-y-1 pt-1">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="rag-alpha-slider" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar' ? 'وزن البحث الدلالي (Alpha α)' : 'Dense Vector Weight (Alpha α)'}
            </label>
            <span className="ltr-isolate font-mono font-bold tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
              {Math.round(denseAlpha * 100)}% Vec / {Math.round((1 - denseAlpha) * 100)}% BM25
            </span>
          </div>
          <input
            id="rag-alpha-slider"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={denseAlpha}
            onChange={(e) => {
              setDenseAlpha(Number(e.target.value));
              touch();
            }}
            className="w-full accent-[#6366F1]"
          />
        </div>

        <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
          <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {lang === 'ar' ? 'تفعيل Cross-Encoder Reranker' : 'Enable Cross-Encoder Reranker'}
          </span>
          <input
            type="checkbox"
            checked={useReranker}
            onChange={(e) => {
              setUseReranker(e.target.checked);
              touch();
            }}
            className="h-4 w-4 accent-[#10B981]"
          />
        </label>
      </div>
    </div>
  );
};

/**
 * 3. Bilingual BPE Tokenization & Causal Self-Attention Lens
 */
export const TokenAttentionLensLab: React.FC<SimProps> = ({ lang, onComplete }) => {
  const [text, setText] = useState<string>(
    lang === 'ar' ? 'بناء خدمة RAG باستخدام FastAPI و pgvector' : 'Build FastAPI RAG service with pgvector'
  );
  const [temperature, setTemperature] = useState<number>(0.7);
  const [topP, setTopP] = useState<number>(0.9);
  const [interacted, setInteracted] = useState(false);

  const touch = () => {
    if (!interacted) {
      setInteracted(true);
      onComplete?.();
    }
  };

  const res = computeTokenAttentionAnalysis({ text, temperature, topP });

  return (
    <div data-testid="sim-token-attention" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div
        className="space-y-4 rounded-2xl border p-5 lg:col-span-7"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
      >
        <div>
          <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
            {lang === 'ar' ? 'عدسة التقطيع (BPE) والانتباه السببي (Causal Attention)' : 'Bilingual BPE Token & Attention Lens'}
          </h3>
          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            {lang === 'ar'
              ? 'قارن عدد التوكنز بين النص العربي والإنجليزي، ولاحظ كيف يخفي القناع السببي (Causal Mask) التوكنز المستقبلية بالأصفار.'
              : 'Compare Arabic vs English subword token inflation and inspect how the causal mask zeroes out future attention.'}
          </p>
        </div>

        {/* Token Chips */}
        <div
          className="rounded-xl border p-3"
          style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
        >
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar' ? 'تقطيع BPE التقديري:' : 'BPE Subword Tokens:'}
            </span>
            <span className="ltr-isolate font-mono tabular-nums" style={{ color: 'var(--color-cyan)' }}>
              {res.tokenCount} tokens · {res.charsPerToken} chars/tok
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {res.tokens.map((tok, i) => (
              <span
                key={`${tok}-${i}`}
                className="rounded-md border px-2 py-0.5 font-mono text-xs"
                style={{
                  backgroundColor: i % 2 === 0 ? 'var(--color-surface-3)' : 'var(--color-surface-1)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                {tok}
              </span>
            ))}
          </div>
        </div>

        {/* Causal Attention Matrix */}
        <div className="space-y-2">
          <div className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {lang === 'ar' ? 'مصفوفة الانتباه السببي (أول 5 توكنز — القناع العلوي = 0)' : 'Causal Self-Attention Heatmap (First 5 Tokens)'}
          </div>
          <div className="ltr-isolate overflow-x-auto">
            <table className="w-full border-collapse font-mono text-[11px] tabular-nums">
              <thead>
                <tr>
                  <th className="p-1.5 text-left" style={{ color: 'var(--color-text-muted)' }}>Q \ K</th>
                  {res.attentionTokens.map((t, idx) => (
                    <th key={`col-${idx}`} className="p-1.5 text-center" style={{ color: 'var(--color-text-secondary)' }}>
                      {t}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {res.attentionMatrix.map((row, i) => (
                  <tr key={`row-${i}`}>
                    <td className="p-1.5 font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                      {res.attentionTokens[i]}
                    </td>
                    {row.map((val, j) => (
                      <td
                        key={`cell-${i}-${j}`}
                        className="border p-1.5 text-center"
                        style={{
                          borderColor: 'var(--color-border)',
                          backgroundColor:
                            j > i
                              ? 'var(--color-surface-2)'
                              : `rgba(67, 56, 202, ${Math.max(0.55, Math.min(0.95, val + 0.35))})`,
                          color: j > i ? 'var(--color-text-muted)' : '#FFFFFF',
                        }}
                      >
                        {j > i ? 'MASK' : val.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Controls + Next Token Softmax */}
      <div
        className="space-y-4 rounded-2xl border p-5 lg:col-span-5"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
      >
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setText('بناء خدمة RAG باستخدام FastAPI و pgvector');
              touch();
            }}
            className="min-h-[36px] rounded-lg border px-2.5 text-xs font-medium"
            style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
          >
            {lang === 'ar' ? 'نموذج عربي' : 'Arabic Sample'}
          </button>
          <button
            type="button"
            onClick={() => {
              setText('Build FastAPI RAG service with pgvector');
              touch();
            }}
            className="min-h-[36px] rounded-lg border px-2.5 text-xs font-medium"
            style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
          >
            {lang === 'ar' ? 'نموذج إنجليزي' : 'English Sample'}
          </button>
        </div>

        <label className="block space-y-1 text-xs">
          <span style={{ color: 'var(--color-text-secondary)' }}>
            {lang === 'ar' ? 'النص المدخل للتقطيع:' : 'Input text to tokenize:'}
          </span>
          <input
            type="text"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              touch();
            }}
            className="min-h-[42px] w-full rounded-lg border px-3 text-xs"
            style={{
              backgroundColor: 'var(--color-surface-2)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          />
        </label>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <label htmlFor="tok-temp" style={{ color: 'var(--color-text-secondary)' }}>Temperature (T)</label>
            <span className="ltr-isolate font-mono font-bold tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
              {temperature.toFixed(1)}
            </span>
          </div>
          <input
            id="tok-temp"
            type="range"
            min={0.1}
            max={1.8}
            step={0.1}
            value={temperature}
            onChange={(e) => {
              setTemperature(Number(e.target.value));
              touch();
            }}
            className="w-full accent-[#6366F1]"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <label htmlFor="tok-topp" style={{ color: 'var(--color-text-secondary)' }}>Nucleus Top-P</label>
            <span className="ltr-isolate font-mono font-bold tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
              {topP.toFixed(2)}
            </span>
          </div>
          <input
            id="tok-topp"
            type="range"
            min={0.2}
            max={1.0}
            step={0.05}
            value={topP}
            onChange={(e) => {
              setTopP(Number(e.target.value));
              touch();
            }}
            className="w-full accent-[#22D3EE]"
          />
        </div>

        {/* Softmax Next-Token Probabilities */}
        <div className="space-y-1.5 pt-1">
          <div className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {lang === 'ar' ? 'توزيع احتمالات التوكن التالي (Softmax + Top-P)' : 'Next-Token Softmax + Top-P Nucleus'}
          </div>
          {res.nextTokenDistribution.map((item) => (
            <div key={item.token} className="ltr-isolate flex items-center gap-2 font-mono text-[11px]">
              <span className="w-16 truncate" style={{ color: item.includedInTopP ? 'var(--color-text-primary)' : 'var(--color-text-muted)' }}>
                {item.token}
              </span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${item.probPct}%`,
                    backgroundColor: item.includedInTopP ? 'var(--color-accent)' : 'var(--color-text-muted)',
                  }}
                />
              </div>
              <span className="w-12 text-right tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
                {item.probPct}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * 4. FastAPI Async Event Loop vs Blocking Sync Timeline
 */
export const FastApiAsyncPipelineLab: React.FC<SimProps> = ({ lang, onComplete }) => {
  const [mode, setMode] = useState<'sync_blocking' | 'async_nonblocking'>('sync_blocking');
  const [concurrentRequests, setConcurrentRequests] = useState<number>(6);
  const [upstreamLatencyMs, setUpstreamLatencyMs] = useState<number>(300);
  const [timeoutMs, setTimeoutMs] = useState<number>(1200);
  const [interacted, setInteracted] = useState(false);

  const touch = () => {
    if (!interacted) {
      setInteracted(true);
      onComplete?.();
    }
  };

  const sim = simulateFastApiEventLoop({
    mode,
    concurrentRequests,
    upstreamLatencyMs,
    timeoutMs,
    retryOnce: true,
  });

  const maxAxisMs = Math.max(sim.totalWallMs, timeoutMs, 500);

  return (
    <div data-testid="sim-fastapi-async" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div
        className="space-y-4 rounded-2xl border p-5 lg:col-span-7"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar' ? 'خط أنابيب FastAPI: حلقة الأحداث Async مقابل الحجب Sync' : 'FastAPI Event Loop: Async vs Blocking Sync'}
            </h3>
            <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar'
                ? 'بدّل بين time.sleep الحاجز و await asyncio.sleep غير الحاجز لترى لماذا تتساقط الطلبات بـ 504 Timeout.'
                : 'Toggle blocking time.sleep vs non-blocking await asyncio.sleep to see why queued requests hit 504 Timeout.'}
            </p>
          </div>
          <span
            className="ltr-isolate rounded-lg border px-2.5 py-1 font-mono text-xs font-bold tabular-nums"
            style={{
              backgroundColor: sim.timedOutCount > 0 ? 'var(--color-danger-bg)' : 'var(--color-success-bg)',
              borderColor: sim.timedOutCount > 0 ? 'var(--color-danger)' : 'var(--color-success)',
              color: sim.timedOutCount > 0 ? 'var(--color-danger)' : 'var(--color-success)',
            }}
          >
            {sim.timedOutCount > 0 ? `${sim.timedOutCount} x 504 Timeout` : '100% 200 OK'}
          </span>
        </div>

        {/* Gantt Timeline */}
        <div className="ltr-isolate space-y-2">
          {sim.spans.map((s) => {
            const waitPct = (s.waitMs / maxAxisMs) * 100;
            const ioPct = (s.ioMs / maxAxisMs) * 100;
            const isTimeout = s.status === '504 Timeout';
            return (
              <div key={s.id} className="flex items-center gap-2 font-mono text-[11px]">
                <span className="w-12 shrink-0 font-bold" style={{ color: 'var(--color-text-secondary)' }}>
                  {s.id}
                </span>
                <div
                  className="relative h-6 flex-1 overflow-hidden rounded-md border"
                  style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
                >
                  {/* Wait Queue Segment */}
                  <div
                    className="absolute top-0 bottom-0"
                    style={{ left: '0%', width: `${waitPct}%`, backgroundColor: 'rgba(148, 163, 184, 0.35)' }}
                  />
                  {/* Active Execution Segment */}
                  <div
                    className="absolute top-0 bottom-0 flex items-center px-1.5 text-[10px] font-bold text-white"
                    style={{
                      left: `${waitPct}%`,
                      width: `${Math.max(4, ioPct)}%`,
                      backgroundColor: isTimeout ? '#B91C1C' : '#047857',
                    }}
                  >
                    {s.endMs}ms
                  </div>
                </div>
                <span
                  className="w-20 shrink-0 text-right font-semibold"
                  style={{ color: isTimeout ? 'var(--color-danger)' : 'var(--color-success)' }}
                >
                  {s.status}
                </span>
              </div>
            );
          })}
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border p-3" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
            <div className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              {lang === 'ar' ? 'الزمن الكلي' : 'Wall Time'}
            </div>
            <div className="ltr-isolate mt-1 font-mono text-base font-bold tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
              {sim.totalWallMs} ms
            </div>
          </div>
          <div className="rounded-xl border p-3" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
            <div className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>p95 Latency</div>
            <div className="ltr-isolate mt-1 font-mono text-base font-bold tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
              {sim.p95LatencyMs} ms
            </div>
          </div>
          <div className="rounded-xl border p-3" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
            <div className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              {lang === 'ar' ? 'الإنتاجية' : 'Throughput'}
            </div>
            <div className="ltr-isolate mt-1 font-mono text-base font-bold tabular-nums" style={{ color: 'var(--color-cyan)' }}>
              {sim.throughputReqPerSec} req/s
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div
        className="space-y-4 rounded-2xl border p-5 lg:col-span-5"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
      >
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('sync_blocking');
              touch();
            }}
            className="min-h-[44px] rounded-xl border px-3 text-xs font-bold transition-colors"
            style={{
              backgroundColor: mode === 'sync_blocking' ? 'var(--color-danger-bg)' : 'var(--color-surface-2)',
              borderColor: mode === 'sync_blocking' ? 'var(--color-danger)' : 'var(--color-border)',
              color: mode === 'sync_blocking' ? 'var(--color-danger)' : 'var(--color-text-primary)',
            }}
          >
            Blocking (time.sleep)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('async_nonblocking');
              touch();
            }}
            className="min-h-[44px] rounded-xl border px-3 text-xs font-bold transition-colors"
            style={{
              backgroundColor: mode === 'async_nonblocking' ? 'var(--color-success-bg)' : 'var(--color-surface-2)',
              borderColor: mode === 'async_nonblocking' ? 'var(--color-success)' : 'var(--color-border)',
              color: mode === 'async_nonblocking' ? 'var(--color-success)' : 'var(--color-text-primary)',
            }}
          >
            Async (await asyncio)
          </button>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <label htmlFor="fa-conc" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar' ? 'الطلبات المتزامنة' : 'Concurrent Requests'}
            </label>
            <span className="ltr-isolate font-mono font-bold tabular-nums">{concurrentRequests}</span>
          </div>
          <input
            id="fa-conc"
            type="range"
            min={2}
            max={8}
            step={1}
            value={concurrentRequests}
            onChange={(e) => {
              setConcurrentRequests(Number(e.target.value));
              touch();
            }}
            className="w-full accent-[#6366F1]"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <label htmlFor="fa-lat" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar' ? 'زمن رد نموذج LLM (Upstream I/O)' : 'Upstream LLM I/O Latency'}
            </label>
            <span className="ltr-isolate font-mono font-bold tabular-nums">{upstreamLatencyMs} ms</span>
          </div>
          <input
            id="fa-lat"
            type="range"
            min={100}
            max={800}
            step={50}
            value={upstreamLatencyMs}
            onChange={(e) => {
              setUpstreamLatencyMs(Number(e.target.value));
              touch();
            }}
            className="w-full accent-[#22D3EE]"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <label htmlFor="fa-timeout" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar' ? 'مهلة البوابة (Gateway Timeout)' : 'Gateway Timeout'}
            </label>
            <span className="ltr-isolate font-mono font-bold tabular-nums">{timeoutMs} ms</span>
          </div>
          <input
            id="fa-timeout"
            type="range"
            min={400}
            max={2400}
            step={100}
            value={timeoutMs}
            onChange={(e) => {
              setTimeoutMs(Number(e.target.value));
              touch();
            }}
            className="w-full accent-[#F59E0B]"
          />
        </div>
      </div>
    </div>
  );
};

type SimulatorTabId = 'vram' | 'rag' | 'tokens' | 'fastapi';

export const DeepAiSimulatorsStudio: React.FC<{
  lang: Language;
  onSimulatorExplored?: () => void;
}> = ({ lang, onSimulatorExplored }) => {
  const [activeTab, setActiveTab] = useState<SimulatorTabId>('vram');

  const tabs: Array<{ id: SimulatorTabId; labelAr: string; labelEn: string; icon: React.ReactNode }> = [
    { id: 'vram', labelAr: 'VRAM و KV-Cache', labelEn: 'VRAM & KV-Cache', icon: <Cpu className="h-4 w-4" /> },
    { id: 'rag', labelAr: 'فضاء المتجهات + BM25', labelEn: '2D Vector + BM25', icon: <Radar className="h-4 w-4" /> },
    { id: 'tokens', labelAr: 'التقطيع BPE والانتباه', labelEn: 'BPE & Attention', icon: <Sparkles className="h-4 w-4" /> },
    { id: 'fastapi', labelAr: 'خط FastAPI Async', labelEn: 'FastAPI Async Loop', icon: <Activity className="h-4 w-4" /> },
  ];

  return (
    <div data-testid="deep-ai-simulators-studio" className="space-y-5">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={lang === 'ar' ? 'محاكيات هندسة AI' : 'AI Systems Simulators'}>
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`sim-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors sm:text-sm"
              style={{
                backgroundColor: active ? 'var(--color-action-primary)' : 'var(--color-surface-1)',
                borderColor: active ? 'var(--color-action-primary)' : 'var(--color-border)',
                color: active ? 'var(--color-action-primary-fg)' : 'var(--color-text-secondary)',
              }}
            >
              {tab.icon}
              <span>{lang === 'ar' ? tab.labelAr : tab.labelEn}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'vram' && <VramKvCacheLab lang={lang} onComplete={onSimulatorExplored} />}
      {activeTab === 'rag' && <VectorRagSpace2dLab lang={lang} onComplete={onSimulatorExplored} />}
      {activeTab === 'tokens' && <TokenAttentionLensLab lang={lang} onComplete={onSimulatorExplored} />}
      {activeTab === 'fastapi' && <FastApiAsyncPipelineLab lang={lang} onComplete={onSimulatorExplored} />}
    </div>
  );
};
