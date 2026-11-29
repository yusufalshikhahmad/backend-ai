import React from 'react';
import { DiagramId, Language } from '../types/academy';

interface ConceptDiagramProps {
  id: DiagramId;
  lang: Language;
}

export const ConceptDiagram: React.FC<ConceptDiagramProps> = ({ id, lang }) => {
  if (id === 'linux-tree') {
    return (
      <figure
        className="rounded-2xl border p-4 sm:p-5"
        style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
      >
        <div className="ltr-isolate overflow-x-auto">
          <svg
            viewBox="0 0 640 240"
            className="mx-auto w-full max-w-[620px]"
            role="img"
            aria-label={
              lang === 'ar'
                ? 'مخطط شجرة الملفات في Linux من الجذر إلى مجلد مشروع ai-backend'
                : 'Linux filesystem tree diagram from root slash to ai-backend project'
            }
          >
            <rect x="260" y="12" width="120" height="36" rx="10" fill="var(--color-surface-1)" stroke="var(--color-cyan)" strokeWidth="1.5" />
            <text x="320" y="35" textAnchor="middle" fill="var(--color-text-primary)" fontSize="14" fontFamily="JetBrains Mono, monospace">
              / (root)
            </text>

            <path d="M320 48 V78 M160 78 H480 M160 78 V96 M480 78 V96" stroke="var(--color-border-strong)" strokeWidth="1.5" fill="none" />

            <rect x="85" y="96" width="150" height="36" rx="10" fill="var(--color-surface-1)" stroke="var(--color-border-strong)" />
            <text x="160" y="119" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="13" fontFamily="JetBrains Mono, monospace">
              /etc  /var  /usr
            </text>

            <rect x="395" y="96" width="170" height="36" rx="10" fill="var(--color-surface-1)" stroke="var(--color-blue)" strokeWidth="1.5" />
            <text x="480" y="119" textAnchor="middle" fill="var(--color-text-primary)" fontSize="13" fontFamily="JetBrains Mono, monospace">
              /home/engineer
            </text>

            <path d="M480 132 V156 M360 156 H570 M360 156 V176 M480 156 V176 M570 156 V176" stroke="var(--color-border-strong)" strokeWidth="1.5" fill="none" />

            <rect x="285" y="176" width="145" height="40" rx="10" fill="var(--color-surface-1)" stroke="var(--color-cyan)" />
            <text x="357" y="201" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontFamily="JetBrains Mono, monospace">
              ai-backend/src/
            </text>

            <rect x="442" y="176" width="90" height="40" rx="10" fill="var(--color-surface-1)" stroke="var(--color-violet)" />
            <text x="487" y="201" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontFamily="JetBrains Mono, monospace">
              configs/
            </text>

            <rect x="542" y="176" width="84" height="40" rx="10" fill="var(--color-surface-1)" stroke="var(--color-warning)" />
            <text x="584" y="201" textAnchor="middle" fill="var(--color-warning)" fontSize="12" fontFamily="JetBrains Mono, monospace">
              .env
            </text>
          </svg>
        </div>
        <figcaption className="mt-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {lang === 'ar'
            ? 'توضيح: تبدأ كل المسارات المطلقة من الجذر / بينما يعيش مشروعك عادةً داخل /home/engineer/ai-backend.'
            : 'Illustration: Absolute paths anchor at /, while your engineering workspace lives under /home/engineer/ai-backend.'}
        </figcaption>
      </figure>
    );
  }

  if (id === 'env-flow') {
    return (
      <figure
        className="rounded-2xl border p-4 sm:p-5"
        style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
      >
        <div className="ltr-isolate overflow-x-auto">
          <svg
            viewBox="0 0 660 175"
            className="mx-auto w-full max-w-[640px]"
            role="img"
            aria-label={lang === 'ar' ? 'مخطط عزل الأسرار ومتغيرات البيئة' : 'Environment variables and .env isolation diagram'}
          >
            <rect x="14" y="42" width="142" height="72" rx="12" fill="var(--color-surface-1)" stroke="var(--color-cyan)" />
            <text x="85" y="72" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">.env.example</text>
            <text x="85" y="94" textAnchor="middle" fill="var(--color-success)" fontSize="11">Committed to Git</text>

            <path d="M156 78 H196" stroke="var(--color-cyan)" strokeWidth="2" />

            <rect x="196" y="42" width="145" height="72" rx="12" fill="var(--color-surface-1)" stroke="var(--color-warning)" />
            <text x="268" y="72" textAnchor="middle" fill="var(--color-warning)" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">.env (mode 600)</text>
            <text x="268" y="94" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11">Ignored via .gitignore</text>

            <path d="M341 78 H381" stroke="var(--color-blue)" strokeWidth="2" />

            <rect x="381" y="42" width="130" height="72" rx="12" fill="var(--color-surface-1)" stroke="var(--color-blue)" />
            <text x="446" y="72" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">export VAR=val</text>
            <text x="446" y="94" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11">Shell Environment</text>

            <path d="M511 78 H545" stroke="var(--color-violet)" strokeWidth="2" />

            <rect x="545" y="42" width="102" height="72" rx="12" fill="var(--color-surface-1)" stroke="var(--color-success)" />
            <text x="596" y="72" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">FastAPI</text>
            <text x="596" y="94" textAnchor="middle" fill="var(--color-success)" fontSize="11">os.environ</text>
          </svg>
        </div>
        <figcaption className="mt-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {lang === 'ar'
            ? 'عزل القالب العام عن ملف الأسرار المحلي يحمي المفاتيح في المستودع ويجعل الإعداد واضحاً لأي مهندس جديد.'
            : 'Separating .env.example from a gitignored .env keeps credentials out of version control while guiding runtime setup.'}
        </figcaption>
      </figure>
    );
  }

  if (id === 'permissions-pipes') {
    return (
      <figure
        className="rounded-2xl border p-4 sm:p-5"
        style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
      >
        <div className="ltr-isolate overflow-x-auto">
          <svg
            viewBox="0 0 660 190"
            className="mx-auto w-full max-w-[640px]"
            role="img"
            aria-label={lang === 'ar' ? 'مخطط أذونات Linux وتدفق الأنابيب' : 'Linux permissions octal breakdown and pipe flow'}
          >
            <rect x="20" y="16" width="190" height="72" rx="12" fill="var(--color-surface-1)" stroke="var(--color-cyan)" />
            <text x="115" y="42" textAnchor="middle" fill="var(--color-cyan)" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">chmod 600 .env</text>
            <text x="115" y="64" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11" fontFamily="JetBrains Mono, monospace">Owner rw- | Grp --- | Oth ---</text>

            <rect x="235" y="16" width="190" height="72" rx="12" fill="var(--color-surface-1)" stroke="var(--color-success)" />
            <text x="330" y="42" textAnchor="middle" fill="var(--color-success)" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">chmod +x start.sh</text>
            <text x="330" y="64" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11" fontFamily="JetBrains Mono, monospace">Mode 755 (-rwxr-xr-x)</text>

            <rect x="450" y="16" width="190" height="72" rx="12" fill="var(--color-surface-1)" stroke="var(--color-error)" />
            <text x="545" y="42" textAnchor="middle" fill="var(--color-error)" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">Avoid chmod 777</text>
            <text x="545" y="64" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11" fontFamily="JetBrains Mono, monospace">Unsafe world rwx</text>

            <rect x="35" y="114" width="165" height="54" rx="10" fill="var(--color-surface-1)" stroke="var(--color-border-strong)" />
            <text x="117" y="145" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontFamily="JetBrains Mono, monospace">cat logs/api.log</text>

            <path d="M200 141 H245" stroke="var(--color-cyan)" strokeWidth="2" />
            <rect x="245" y="114" width="165" height="54" rx="10" fill="var(--color-surface-1)" stroke="var(--color-blue)" />
            <text x="327" y="145" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontFamily="JetBrains Mono, monospace">| grep ERROR</text>

            <path d="M410 141 H455" stroke="var(--color-violet)" strokeWidth="2" />
            <rect x="455" y="114" width="165" height="54" rx="10" fill="var(--color-surface-1)" stroke="var(--color-violet)" />
            <text x="537" y="145" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontFamily="JetBrains Mono, monospace">| wc -l → count</text>
          </svg>
        </div>
        <figcaption className="mt-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {lang === 'ar'
            ? 'تطبيق أقل صلاحية (600 للأسرار / 755 للسكربتات) مع تمرير السجلات عبر الأنبوب | لعزل الأخطاء بدقة.'
            : 'Enforce least-privilege modes (600 secrets / 755 scripts) and compose pipelines with | to isolate errors fast.'}
        </figcaption>
      </figure>
    );
  }

  if (id === 'service-debug') {
    return (
      <figure
        className="rounded-2xl border p-4 sm:p-5"
        style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
      >
        <div className="ltr-isolate overflow-x-auto">
          <svg
            viewBox="0 0 660 165"
            className="mx-auto w-full max-w-[640px]"
            role="img"
            aria-label={lang === 'ar' ? 'منهجية تشخيص أعطال خدمات Linux' : 'Systematic Linux service troubleshooting workflow'}
          >
            <rect x="14" y="45" width="136" height="62" rx="12" fill="var(--color-surface-1)" stroke="var(--color-cyan)" />
            <text x="82" y="72" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontWeight="700">1. Path & Files</text>
            <text x="82" y="92" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11" fontFamily="JetBrains Mono, monospace">pwd && ls -la</text>

            <path d="M150 76 H184" stroke="var(--color-cyan)" strokeWidth="2" />
            <rect x="184" y="45" width="136" height="62" rx="12" fill="var(--color-surface-1)" stroke="var(--color-blue)" />
            <text x="252" y="72" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontWeight="700">2. Processes</text>
            <text x="252" y="92" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11" fontFamily="JetBrains Mono, monospace">ps (exit code 0/1)</text>

            <path d="M320 76 H354" stroke="var(--color-blue)" strokeWidth="2" />
            <rect x="354" y="45" width="136" height="62" rx="12" fill="var(--color-surface-1)" stroke="var(--color-warning)" />
            <text x="422" y="72" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontWeight="700">3. Logs Triage</text>
            <text x="422" y="92" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11" fontFamily="JetBrains Mono, monospace">tail | grep ERROR</text>

            <path d="M490 76 H520" stroke="var(--color-violet)" strokeWidth="2" />
            <rect x="520" y="45" width="128" height="62" rx="12" fill="var(--color-surface-1)" stroke="var(--color-success)" />
            <text x="584" y="72" textAnchor="middle" fill="var(--color-success)" fontSize="12" fontWeight="700">4. Targeted Fix</text>
            <text x="584" y="92" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11" fontFamily="JetBrains Mono, monospace">chmod / export</text>
          </svg>
        </div>
        <figcaption className="mt-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {lang === 'ar'
            ? 'تشخيص قائم على الدليل: تأكد من المسار والملفات ← افحص العمليات ← اقرأ السجلات ← عالج السبب الجذري.'
            : 'Evidence-driven triage: check path & files → inspect processes → read logs → apply targeted repair.'}
        </figcaption>
      </figure>
    );
  }

  if (id === 'rag-flow') {
    return (
      <figure
        className="rounded-2xl border p-4 sm:p-5"
        style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
      >
        <div className="ltr-isolate overflow-x-auto">
          <svg
            viewBox="0 0 680 170"
            className="mx-auto w-full max-w-[660px]"
            role="img"
            aria-label={lang === 'ar' ? 'مخطط خط أنابيب RAG' : 'Illustrative RAG pipeline diagram'}
          >
            <rect x="16" y="45" width="120" height="62" rx="12" fill="var(--color-surface-1)" stroke="var(--color-border-strong)" />
            <text x="76" y="72" textAnchor="middle" fill="var(--color-text-primary)" fontSize="13" fontWeight="600">1. Docs</text>
            <text x="76" y="92" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11">Chunk + Overlap</text>

            <path d="M136 76 H178" stroke="var(--color-cyan)" strokeWidth="2" />

            <rect x="178" y="45" width="136" height="62" rx="12" fill="var(--color-surface-1)" stroke="var(--color-blue)" />
            <text x="246" y="72" textAnchor="middle" fill="var(--color-text-primary)" fontSize="13" fontWeight="600">2. Index</text>
            <text x="246" y="92" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11">Vectors + Metadata</text>

            <path d="M314 76 H356" stroke="var(--color-blue)" strokeWidth="2" />

            <rect x="356" y="45" width="136" height="62" rx="12" fill="var(--color-surface-1)" stroke="var(--color-violet)" />
            <text x="424" y="72" textAnchor="middle" fill="var(--color-text-primary)" fontSize="13" fontWeight="600">3. Retrieve Top-K</text>
            <text x="424" y="92" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11">Ranked Passages</text>

            <path d="M492 76 H534" stroke="var(--color-violet)" strokeWidth="2" />

            <rect x="534" y="45" width="130" height="62" rx="12" fill="var(--color-surface-1)" stroke="var(--color-success)" />
            <text x="599" y="72" textAnchor="middle" fill="var(--color-text-primary)" fontSize="13" fontWeight="600">4. Grounded LLM</text>
            <text x="599" y="92" textAnchor="middle" fill="var(--color-success)" fontSize="11">Answer + [Citations]</text>
          </svg>
        </div>
        <figcaption className="mt-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {lang === 'ar'
            ? 'رسم توضيحي لمراحل RAG الأربع مع إسناد المصادر.'
            : 'Illustrative diagram of the 4-stage RAG retrieval and citation pipeline.'}
        </figcaption>
      </figure>
    );
  }

  if (id === 'python-toolchain') {
    return (
      <figure
        className="rounded-2xl border p-4 sm:p-5"
        style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
      >
        <div className="ltr-isolate overflow-x-auto">
          <svg
            viewBox="0 0 680 180"
            className="mx-auto w-full max-w-[660px]"
            role="img"
            aria-label={lang === 'ar' ? 'مخطط مقارنة بايثون النظامي والبيئة المعزولة و uv' : 'Python isolation diagram: system python vs venv and uv'}
          >
            <rect x="16" y="34" width="185" height="96" rx="12" fill="var(--color-surface-1)" stroke="var(--color-error)" />
            <text x="108" y="60" textAnchor="middle" fill="var(--color-error)" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">System Python</text>
            <text x="108" y="82" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11">/usr/bin/python3</text>
            <text x="108" y="102" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10">Shared by OS tools (Risky!)</text>

            <rect x="242" y="34" width="190" height="96" rx="12" fill="var(--color-surface-1)" stroke="var(--color-blue)" />
            <text x="337" y="60" textAnchor="middle" fill="var(--color-blue)" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">.venv (venv + pip)</text>
            <text x="337" y="82" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11">Isolated site-packages</text>
            <text x="337" y="102" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10">Manual freeze / slower resolve</text>

            <rect x="468" y="34" width="196" height="96" rx="12" fill="var(--color-surface-1)" stroke="var(--color-cyan)" />
            <text x="566" y="60" textAnchor="middle" fill="var(--color-cyan)" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">uv + pyproject.toml</text>
            <text x="566" y="82" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11">uv.lock + .venv/</text>
            <text x="566" y="102" textAnchor="middle" fill="var(--color-success)" fontSize="10">Reproducible & Fast Sync</text>
          </svg>
        </div>
        <figcaption className="mt-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {lang === 'ar'
            ? 'عزل حزم المشروع داخل .venv مع pyproject.toml و uv.lock يمنع تعارض الإصدارات ويحمي Python الخاص بالنظام.'
            : 'Isolating dependencies inside .venv with pyproject.toml and uv.lock prevents version drift and protects OS system Python.'}
        </figcaption>
      </figure>
    );
  }

  if (id === 'gpu-cuda-stack') {
    return (
      <figure
        className="rounded-2xl border p-4 sm:p-5"
        style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
      >
        <div className="ltr-isolate overflow-x-auto">
          <svg
            viewBox="0 0 660 205"
            className="mx-auto w-full max-w-[640px]"
            role="img"
            aria-label={lang === 'ar' ? 'طبقات تشغيل PyTorch على المعالج أو بطاقة GPU و CUDA' : 'PyTorch CPU vs GPU and NVIDIA CUDA stack layers'}
          >
            <rect x="40" y="14" width="250" height="44" rx="10" fill="var(--color-surface-1)" stroke="var(--color-cyan)" />
            <text x="165" y="40" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">PyTorch Code (.to(device))</text>

            <path d="M165 58 V74" stroke="var(--color-cyan)" strokeWidth="2" />
            <rect x="40" y="74" width="250" height="40" rx="10" fill="var(--color-surface-1)" stroke="var(--color-blue)" />
            <text x="165" y="99" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11" fontFamily="JetBrains Mono, monospace">CUDA Runtime + cuDNN (Wheel)</text>

            <path d="M165 114 V130" stroke="var(--color-blue)" strokeWidth="2" />
            <rect x="40" y="130" width="250" height="42" rx="10" fill="var(--color-surface-1)" stroke="var(--color-violet)" />
            <text x="165" y="155" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontFamily="JetBrains Mono, monospace">Linux Kernel NVIDIA Driver + GPU</text>

            <rect x="345" y="24" width="280" height="62" rx="12" fill="var(--color-surface-1)" stroke="var(--color-border-strong)" />
            <text x="485" y="49" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontWeight="700">CPU (Latency / Control)</text>
            <text x="485" y="70" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11">FastAPI routing, JSON, fallback</text>

            <rect x="345" y="106" width="280" height="62" rx="12" fill="var(--color-surface-1)" stroke="var(--color-success)" />
            <text x="485" y="131" textAnchor="middle" fill="var(--color-success)" fontSize="12" fontWeight="700">GPU (Parallel Matrix Math)</text>
            <text x="485" y="152" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11">Embeddings, LLM inference, tensors</text>
          </svg>
        </div>
        <figcaption className="mt-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {lang === 'ar'
            ? 'يتواصل PyTorch مع البطاقة عبر طبقات CUDA و Driver؛ إذا غابت أي طبقة يعود الكود بأمان إلى CPU عبر نمط device.'
            : 'PyTorch talks to the GPU through CUDA/cuDNN and the Linux NVIDIA kernel driver; safe device selection falls back cleanly to CPU.'}
        </figcaption>
      </figure>
    );
  }

  if (id === 'local-ai-infra') {
    return (
      <figure
        className="rounded-2xl border p-4 sm:p-5"
        style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
      >
        <div className="ltr-isolate overflow-x-auto">
          <svg
            viewBox="0 0 680 190"
            className="mx-auto w-full max-w-[660px]"
            role="img"
            aria-label={lang === 'ar' ? 'بنية الخدمات المحلية: FastAPI و Docker و Ollama و Postgres/pgvector و Redis' : 'Local AI backend stack: FastAPI, Docker, Ollama, Postgres+pgvector, and Redis'}
          >
            <rect x="16" y="56" width="142" height="72" rx="12" fill="var(--color-surface-1)" stroke="var(--color-cyan)" />
            <text x="87" y="86" textAnchor="middle" fill="var(--color-cyan)" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">FastAPI</text>
            <text x="87" y="108" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11">API Orchestrator :8000</text>

            <path d="M158 92 H218 M218 44 V142 M218 44 H258 M218 92 H258 M218 142 H258" stroke="var(--color-border-strong)" strokeWidth="2" fill="none" />

            <rect x="258" y="18" width="215" height="48" rx="10" fill="var(--color-surface-1)" stroke="var(--color-violet)" />
            <text x="365" y="47" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontFamily="JetBrains Mono, monospace">Ollama LLM Server :11434</text>

            <rect x="258" y="72" width="215" height="48" rx="10" fill="var(--color-surface-1)" stroke="var(--color-blue)" />
            <text x="365" y="101" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontFamily="JetBrains Mono, monospace">PostgreSQL + pgvector :5432</text>

            <rect x="258" y="126" width="215" height="48" rx="10" fill="var(--color-surface-1)" stroke="var(--color-warning)" />
            <text x="365" y="155" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontFamily="JetBrains Mono, monospace">Redis Cache / Queue :6379</text>

            <rect x="500" y="34" width="164" height="120" rx="14" fill="var(--color-surface-1)" stroke="var(--color-success)" strokeDasharray="5 4" />
            <text x="582" y="74" textAnchor="middle" fill="var(--color-success)" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">Docker Containers</text>
            <text x="582" y="98" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10">Isolated FS + Ports</text>
            <text x="582" y="116" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10">Volumes + .env</text>
          </svg>
        </div>
        <figcaption className="mt-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {lang === 'ar'
            ? 'يتصل FastAPI بالخدمات الداعمة عبر منافذ معزولة (غالباً داخل حاويات Docker) وإعدادات .env واضحة.'
            : 'FastAPI orchestrates inference (Ollama), durable relational/vector storage (PostgreSQL + pgvector), and fast cache/queues (Redis) inside containers.'}
        </figcaption>
      </figure>
    );
  }

  return (
    <figure
      className="rounded-2xl border p-4 sm:p-5"
      style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
    >
      <div className="ltr-isolate overflow-x-auto">
        <svg
          viewBox="0 0 640 160"
          className="mx-auto w-full max-w-[620px]"
          role="img"
          aria-label={lang === 'ar' ? 'مخطط حلقة الوكيل والأدوات' : 'Agent tool loop diagram'}
        >
          <rect x="20" y="50" width="120" height="54" rx="12" fill="var(--color-surface-1)" stroke="var(--color-cyan)" />
          <text x="80" y="82" textAnchor="middle" fill="var(--color-text-primary)" fontSize="13" fontWeight="600">Plan / Reason</text>

          <path d="M140 77 H195" stroke="var(--color-cyan)" strokeWidth="2" />
          <rect x="195" y="50" width="125" height="54" rx="12" fill="var(--color-surface-1)" stroke="var(--color-blue)" />
          <text x="257" y="82" textAnchor="middle" fill="var(--color-text-primary)" fontSize="13" fontWeight="600">Select MCP Tool</text>

          <path d="M320 77 H375" stroke="var(--color-blue)" strokeWidth="2" />
          <rect x="375" y="50" width="120" height="54" rx="12" fill="var(--color-surface-1)" stroke="var(--color-warning)" />
          <text x="435" y="82" textAnchor="middle" fill="var(--color-text-primary)" fontSize="13" fontWeight="600">Sandbox Run</text>

          <path d="M495 77 H535" stroke="var(--color-violet)" strokeWidth="2" />
          <rect x="535" y="50" width="90" height="54" rx="12" fill="var(--color-surface-1)" stroke="var(--color-success)" />
          <text x="580" y="82" textAnchor="middle" fill="var(--color-success)" fontSize="13" fontWeight="600">Verify</text>
        </svg>
      </div>
    </figure>
  );
};
