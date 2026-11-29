import React, { useState } from 'react';
import {
  CheckCircle2,
  FolderOpen,
  FileText,
  ShieldCheck,
  ShieldAlert,
  Cpu,
  Layers,
  Box,
  Server,
  Eye,
} from 'lucide-react';
import { InteractiveVizId, Language, LocalizedText } from '../../types/academy';
import {
  FastApiAsyncPipelineLab,
  TokenAttentionLensLab,
  VectorRagSpace2dLab,
  VramKvCacheLab,
} from '../labs/DeepAiSimulatorsStudio';

interface InteractiveVizProps {
  vizId: InteractiveVizId;
  goal: LocalizedText;
  lang: Language;
  completed?: boolean;
  onComplete: () => void;
}

const FilesystemExplorerViz: React.FC<{ lang: Language; onComplete: () => void }> = ({ lang, onComplete }) => {
  const [cwd, setCwd] = useState<'/home/engineer/ai-backend' | '/home/engineer/ai-backend/services/rag-api' | '/home/engineer/ai-backend/configs'>('/home/engineer/ai-backend');
  const [showHidden, setShowHidden] = useState(false);
  const [visited, setVisited] = useState<Set<string>>(() => new Set(['root']));

  const recordStep = (key: string) => {
    const next = new Set(visited);
    next.add(key);
    setVisited(next);
    if (visited.size < 3 && next.size >= 3) {
      onComplete();
    }
  };

  const filesByCwd: Record<string, Array<{ name: string; kind: 'dir' | 'file'; hidden?: boolean }>> = {
    '/home/engineer/ai-backend': [
      { name: '.env.example', kind: 'file', hidden: true },
      { name: '.gitignore', kind: 'file', hidden: true },
      { name: 'pyproject.toml', kind: 'file' },
      { name: 'src/', kind: 'dir' },
      { name: 'configs/', kind: 'dir' },
      { name: 'services/', kind: 'dir' },
    ],
    '/home/engineer/ai-backend/services/rag-api': [
      { name: '.env', kind: 'file', hidden: true },
      { name: 'app.py', kind: 'file' },
      { name: 'Dockerfile', kind: 'file' },
    ],
    '/home/engineer/ai-backend/configs': [
      { name: 'model.yaml', kind: 'file' },
      { name: 'logging.ini', kind: 'file' },
    ],
  };

  const visibleEntries = filesByCwd[cwd].filter((entry) => showHidden || !entry.hidden);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setCwd('/home/engineer/ai-backend');
            recordStep('home');
          }}
          className="ltr-isolate min-h-[44px] rounded-lg border px-3 font-mono text-xs font-semibold"
          style={{
            backgroundColor: cwd === '/home/engineer/ai-backend' ? 'var(--color-surface-3)' : 'var(--color-surface-1)',
            borderColor: cwd === '/home/engineer/ai-backend' ? 'var(--color-cyan)' : 'var(--color-border)',
            color: 'var(--color-text-primary)',
          }}
        >
          cd ~/ai-backend
        </button>
        <button
          type="button"
          onClick={() => {
            setCwd('/home/engineer/ai-backend/services/rag-api');
            recordStep('rag');
          }}
          className="ltr-isolate min-h-[44px] rounded-lg border px-3 font-mono text-xs font-semibold"
          style={{
            backgroundColor: cwd.endsWith('rag-api') ? 'var(--color-surface-3)' : 'var(--color-surface-1)',
            borderColor: cwd.endsWith('rag-api') ? 'var(--color-cyan)' : 'var(--color-border)',
            color: 'var(--color-text-primary)',
          }}
        >
          cd services/rag-api
        </button>
        <button
          type="button"
          onClick={() => {
            setCwd('/home/engineer/ai-backend/configs');
            recordStep('configs');
          }}
          className="ltr-isolate min-h-[44px] rounded-lg border px-3 font-mono text-xs font-semibold"
          style={{
            backgroundColor: cwd.endsWith('configs') ? 'var(--color-surface-3)' : 'var(--color-surface-1)',
            borderColor: cwd.endsWith('configs') ? 'var(--color-cyan)' : 'var(--color-border)',
            color: 'var(--color-text-primary)',
          }}
        >
          cd ../configs
        </button>
        <button
          type="button"
          aria-pressed={showHidden}
          onClick={() => {
            setShowHidden((s) => !s);
            recordStep('ls-la');
          }}
          className="ltr-isolate inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 font-mono text-xs font-semibold"
          style={{
            backgroundColor: showHidden ? 'var(--color-surface-3)' : 'var(--color-surface-1)',
            borderColor: showHidden ? 'var(--color-success)' : 'var(--color-border)',
            color: showHidden ? 'var(--color-success)' : 'var(--color-text-primary)',
          }}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>{showHidden ? 'ls -la (dotfiles ON)' : 'ls (toggle -la)'}</span>
        </button>
      </div>

      <div className="rounded-xl border p-3.5" style={{ backgroundColor: '#090B10', borderColor: 'var(--color-border)' }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="ltr-isolate font-mono text-xs text-[#67E8F9]">
            $ pwd → {cwd}
          </p>
          <span className="ltr-isolate font-mono text-[11px] text-[#94A3B8]">
            {Math.min(3, visited.size)}/3 {lang === 'ar' ? 'خطوات مستكشفة' : 'steps explored'}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-[#94A3B8]">
          {lang === 'ar'
            ? `المسار النسبي configs/model.yaml يُحل الآن إلى: ${cwd}/configs/model.yaml`
            : `Relative path configs/model.yaml currently resolves to: ${cwd}/configs/model.yaml`}
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {visibleEntries.map((entry) => (
            <div
              key={entry.name}
              className="ltr-isolate flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 font-mono text-xs text-[#E2E8F0]"
            >
              {entry.kind === 'dir' ? (
                <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
              ) : (
                <FileText className="h-3.5 w-3.5 shrink-0 text-[#A5B4FC]" />
              )}
              <span className="truncate">{entry.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const SecretLeakSimViz: React.FC<{ lang: Language; onComplete: () => void }> = ({ lang, onComplete }) => {
  const [inGitignore, setInGitignore] = useState(false);
  const [keyInExample, setKeyInExample] = useState(true);

  const isSafe = inGitignore && !keyInExample;

  const updateState = (nextIgnore: boolean, nextExample: boolean) => {
    setInGitignore(nextIgnore);
    setKeyInExample(nextExample);
    if (nextIgnore && !nextExample) {
      onComplete();
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          aria-pressed={inGitignore}
          onClick={() => updateState(!inGitignore, keyInExample)}
          className="min-h-[44px] rounded-xl border px-3.5 py-2 text-start text-xs font-semibold"
          style={{
            backgroundColor: inGitignore ? 'var(--color-success-bg)' : 'var(--color-surface-1)',
            borderColor: inGitignore ? 'var(--color-success)' : 'var(--color-border)',
            color: 'var(--color-text-primary)',
          }}
        >
          {inGitignore
            ? lang === 'ar'
              ? '✓ .env مضاف داخل .gitignore'
              : '✓ .env listed in .gitignore'
            : lang === 'ar'
              ? '✗ .env غير مستبعد في .gitignore (اضغط للإصلاح)'
              : '✗ .env missing from .gitignore (click to fix)'}
        </button>

        <button
          type="button"
          aria-pressed={!keyInExample}
          onClick={() => updateState(inGitignore, !keyInExample)}
          className="min-h-[44px] rounded-xl border px-3.5 py-2 text-start text-xs font-semibold"
          style={{
            backgroundColor: !keyInExample ? 'var(--color-success-bg)' : 'var(--color-warning-bg)',
            borderColor: !keyInExample ? 'var(--color-success)' : 'var(--color-warning)',
            color: 'var(--color-text-primary)',
          }}
        >
          {keyInExample
            ? lang === 'ar'
              ? '⚠ مفتاح حقيقي داخل .env.example (اضغط لنقل القيمة إلى .env)'
              : '⚠ Real API key in .env.example (click to use placeholder)'
            : lang === 'ar'
              ? '✓ .env.example يحتوي أسماء المتغيرات فقط'
              : '✓ .env.example uses safe placeholder only'}
        </button>
      </div>

      <div
        className="rounded-xl border p-4 text-xs sm:text-sm"
        style={{
          backgroundColor: isSafe ? 'var(--color-success-bg)' : 'var(--color-error-bg)',
          borderColor: 'var(--color-border-strong)',
        }}
      >
        <div className="flex items-start gap-2.5">
          {isSafe ? (
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-success)' }} />
          ) : (
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-error)' }} />
          )}
          <div className="space-y-1">
            <p className="font-bold" style={{ color: isSafe ? 'var(--color-success)' : 'var(--color-error)' }}>
              {isSafe
                ? lang === 'ar'
                  ? 'git commit آمن: لا توجد أسرار مكشوفة في المستودع!'
                  : 'Safe git commit: zero secrets staged for GitHub!'
                : lang === 'ar'
                  ? 'خطر تسريب أسرار! سيُرفع المفتاح السري في تاريخ Git العام.'
                  : 'Secret leak detected! Real credentials would be exposed in Git history.'}
            </p>
            <pre className="ltr-isolate overflow-x-auto font-mono text-[11px]" style={{ color: 'var(--color-text-primary)' }}>
              {isSafe
                ? '$ git status --short\nM .gitignore\nM .env.example  (OPENAI_API_KEY=your_key_here)\n# .env is cleanly ignored'
                : `$ git status --short\n${!inGitignore ? 'A .env  <-- SECRET LEAK!\n' : ''}${keyInExample ? 'M .env.example  (OPENAI_API_KEY=sk-live-987... <-- SECRET LEAK!)' : ''}`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

const VenvUvCompareViz: React.FC<{ lang: Language; onComplete: () => void }> = ({ lang, onComplete }) => {
  const [selected, setSelected] = useState<'system' | 'venv' | 'uv'>('system');
  const [explored, setExplored] = useState<Set<string>>(() => new Set(['system']));

  const pick = (mode: 'system' | 'venv' | 'uv') => {
    setSelected(mode);
    const next = new Set(explored);
    next.add(mode);
    setExplored(next);
    if (explored.size < 3 && next.size >= 3) {
      onComplete();
    }
  };

  const profiles = {
    system: {
      title: 'System Python (/usr/bin/python3)',
      cmd: 'pip install fastapi==0.115.0  # Unsafe on Ubuntu/Debian!',
      isolation: lang === 'ar' ? 'منعدم — يلوّث بايثون الخاص بنظام التشغيل' : 'None — pollutes OS Python (PEP 668 externally-managed error)',
      lock: lang === 'ar' ? 'لا يوجد ملف قفل' : 'No deterministic lockfile',
      tone: 'var(--color-error)',
    },
    venv: {
      title: 'python3 -m venv .venv + pip',
      cmd: 'python3 -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt',
      isolation: lang === 'ar' ? 'جيد — مجلد .venv معزول لكل مشروع' : 'Good — isolated .venv per project',
      lock: lang === 'ar' ? 'requirements.txt (يتطلب pip freeze يدوياً)' : 'requirements.txt (manual pip freeze)',
      tone: 'var(--color-blue)',
    },
    uv: {
      title: 'uv + pyproject.toml + uv.lock',
      cmd: 'uv init && uv add fastapi uvicorn && uv sync --frozen',
      isolation: lang === 'ar' ? 'ممتاز — يدير .venv وإصدار بايثون تلقائياً' : 'Excellent — manages Python + .venv automatically',
      lock: lang === 'ar' ? 'uv.lock دقيق وحتمي وسريع جداً (Rust)' : 'Deterministic cross-platform uv.lock + fast Rust resolver',
      tone: 'var(--color-success)',
    },
  };

  const info = profiles[selected];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {(['system', 'venv', 'uv'] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            aria-pressed={selected === mode}
            onClick={() => pick(mode)}
            className="ltr-isolate min-h-[44px] rounded-xl border px-3.5 font-mono text-xs font-semibold"
            style={{
              backgroundColor: selected === mode ? 'var(--color-surface-3)' : 'var(--color-surface-1)',
              borderColor: selected === mode ? 'var(--color-cyan)' : 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          >
            {mode === 'system' ? '1. System Python' : mode === 'venv' ? '2. venv + pip' : '3. uv + uv.lock'}
          </button>
        ))}
      </div>

      <div className="rounded-xl border p-4 text-xs sm:text-sm" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="ltr-isolate font-mono font-bold" style={{ color: info.tone }}>{info.title}</p>
          <span className="ltr-isolate font-mono text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
            {explored.size}/3 {lang === 'ar' ? 'أوضاع تمت مقارنتها' : 'modes compared'}
          </span>
        </div>
        <p className="mt-2" style={{ color: 'var(--color-text-secondary)' }}>
          <strong>{lang === 'ar' ? 'العزل: ' : 'Isolation: '}</strong>{info.isolation}
        </p>
        <p className="mt-1" style={{ color: 'var(--color-text-secondary)' }}>
          <strong>{lang === 'ar' ? 'تثبيت الإصدارات: ' : 'Reproducibility: '}</strong>{info.lock}
        </p>
        <pre className="ltr-isolate mt-3 overflow-x-auto rounded-lg bg-[#090B10] p-3 font-mono text-xs text-[#E2E8F0]">
          $ {info.cmd}
        </pre>
      </div>
    </div>
  );
};

const CpuGpuDeviceViz: React.FC<{ lang: Language; onComplete: () => void }> = ({ lang, onComplete }) => {
  const [hasGpuDriver, setHasGpuDriver] = useState(true);
  const [safeFallback, setSafeFallback] = useState(true);
  const [testedCount, setTestedCount] = useState(0);

  const runCheck = (nextGpu: boolean, nextSafe: boolean) => {
    setHasGpuDriver(nextGpu);
    setSafeFallback(nextSafe);
    const next = testedCount + 1;
    setTestedCount(next);
    if (testedCount < 2 && next >= 2) {
      onComplete();
    }
  };

  const crashed = !hasGpuDriver && !safeFallback;
  const activeDevice = hasGpuDriver ? 'cuda:0' : safeFallback ? 'cpu (fallback)' : 'CRASH';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={hasGpuDriver}
          onClick={() => runCheck(!hasGpuDriver, safeFallback)}
          className="min-h-[40px] rounded-xl border px-3.5 text-xs font-semibold"
          style={{
            backgroundColor: hasGpuDriver ? 'var(--color-surface-3)' : 'var(--color-surface-1)',
            borderColor: hasGpuDriver ? 'var(--color-cyan)' : 'var(--color-border)',
            color: 'var(--color-text-primary)',
          }}
        >
          {hasGpuDriver
            ? lang === 'ar'
              ? 'العتاد: خادم فيه GPU + Driver + CUDA'
              : 'Host: NVIDIA GPU + Driver + CUDA'
            : lang === 'ar'
              ? 'العتاد: خادم CPU فقط (بدون GPU)'
              : 'Host: CPU-only VM (No GPU)'}
        </button>

        <button
          type="button"
          aria-pressed={safeFallback}
          onClick={() => runCheck(hasGpuDriver, !safeFallback)}
          className="min-h-[40px] rounded-xl border px-3.5 text-xs font-semibold"
          style={{
            backgroundColor: safeFallback ? 'var(--color-surface-3)' : 'var(--color-warning-bg)',
            borderColor: safeFallback ? 'var(--color-success)' : 'var(--color-warning)',
            color: 'var(--color-text-primary)',
          }}
        >
          {safeFallback
            ? lang === 'ar'
              ? 'النمط: torch.device("cuda" if available else "cpu")'
              : 'Code: Safe torch.device fallback'
            : lang === 'ar'
              ? 'النمط: .to("cuda") مباشرة بدون فحص'
              : 'Code: Hardcoded .to("cuda")'}
        </button>
      </div>

      <div
        className="rounded-xl border p-4 text-xs sm:text-sm"
        style={{
          backgroundColor: crashed ? 'var(--color-error-bg)' : 'var(--color-surface-1)',
          borderColor: crashed ? 'var(--color-error)' : 'var(--color-border-strong)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 font-bold" style={{ color: crashed ? 'var(--color-error)' : 'var(--color-success)' }}>
            <Cpu className="h-4 w-4" />
            <span className="ltr-isolate font-mono">{activeDevice}</span>
          </span>
          <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
            {lang === 'ar' ? `تجارب منفذة: ${testedCount}` : `Scenarios tested: ${testedCount}`}
          </span>
        </div>
        <pre className="ltr-isolate mt-2 overflow-x-auto rounded-lg bg-[#090B10] p-3 font-mono text-xs text-[#E2E8F0]">
          {crashed
            ? 'AssertionError: Torch not compiled with CUDA enabled / Found no NVIDIA driver on your system!'
            : hasGpuDriver
              ? '$ nvidia-smi -> NVIDIA L4 24GB\ntorch.cuda.is_available() == True -> Running embeddings on GPU (~14x faster)'
              : 'torch.cuda.is_available() == False -> Cleanly fell back to CPU without crashing FastAPI startup'}
        </pre>
      </div>
    </div>
  );
};

const DockerLifecycleViz: React.FC<{ lang: Language; onComplete: () => void }> = ({ lang, onComplete }) => {
  const [stage, setStage] = useState<'build' | 'run' | 'logs' | 'volume'>('build');
  const [seen, setSeen] = useState<Set<string>>(() => new Set(['build']));

  const selectStage = (next: 'build' | 'run' | 'logs' | 'volume') => {
    setStage(next);
    const copy = new Set(seen);
    copy.add(next);
    setSeen(copy);
    if (seen.size < 3 && copy.size >= 3) {
      onComplete();
    }
  };

  const stages = {
    build: {
      cmd: 'docker build -t rag-api:v1 .',
      note: lang === 'ar'
        ? 'يبني صورة (Image) غير قابلة للتعديل تحتوي بايثون والمكتبات فقط — دون تضمين ملف .env السري.'
        : 'Builds an immutable Image containing Python & deps — never bake .env secrets into the Image.',
    },
    run: {
      cmd: 'docker run -d --name rag --env-file .env -p 8000:8000 rag-api:v1',
      note: lang === 'ar'
        ? 'ينشئ حاوية (Container) حية ويمرّر الأسرار وقت التشغيل ويربط منفذ الخادم 8000 بالمنفذ الداخلي.'
        : 'Starts a live Container, injects runtime secrets via --env-file, and publishes host port 8000.',
    },
    logs: {
      cmd: 'docker ps && docker logs --tail 20 rag',
      note: lang === 'ar'
        ? 'يتحقق من أن الحاوية في حالة Up وليست Exited (1)، ويقرأ stdout/stderr لتشخيص سبب التوقف.'
        : 'Verifies container status is Up (not Exited 1) and reads stdout/stderr logs for crash root cause.',
    },
    volume: {
      cmd: 'docker run -v pgdata:/var/lib/postgresql/data postgres:16',
      note: lang === 'ar'
        ? 'بدون Volume (-v) تُمحى بيانات قاعدة البيانات أو النماذج بمجرد حذف الحاوية؛ الـ Volume يحفظها على القرص.'
        : 'Container filesystems are ephemeral; a named Volume (-v) preserves Postgres vectors & model weights across restarts.',
    },
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {(['build', 'run', 'logs', 'volume'] as const).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={stage === s}
            onClick={() => selectStage(s)}
            className="ltr-isolate inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 font-mono text-xs font-semibold"
            style={{
              backgroundColor: stage === s ? 'var(--color-surface-3)' : 'var(--color-surface-1)',
              borderColor: stage === s ? 'var(--color-cyan)' : 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          >
            <Box className="h-3.5 w-3.5" />
            <span>{s}</span>
          </button>
        ))}
      </div>
      <div className="rounded-xl border p-4 text-xs sm:text-sm" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="ltr-isolate font-mono text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
            $ {stages[stage].cmd}
          </span>
          <span className="ltr-isolate font-mono text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
            {Math.min(3, seen.size)}/3 {lang === 'ar' ? 'مراحل' : 'stages'}
          </span>
        </div>
        <pre className="ltr-isolate overflow-x-auto rounded-lg bg-[#090B10] p-3 font-mono text-xs text-[#67E8F9]">
          $ {stages[stage].cmd}
        </pre>
        <p className="mt-2.5 leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
          {stages[stage].note}
        </p>
      </div>
    </div>
  );
};

const LocalAiStackViz: React.FC<{ lang: Language; onComplete: () => void }> = ({ lang, onComplete }) => {
  const [services, setServices] = useState({
    ollama: true,
    postgres: false,
    redis: true,
  });
  const [testedFailureAndFix, setTestedFailureAndFix] = useState(false);

  const toggleService = (key: 'ollama' | 'postgres' | 'redis') => {
    const next = { ...services, [key]: !services[key] };
    setServices(next);
    if (next.ollama && next.postgres && next.redis) {
      setTestedFailureAndFix(true);
      onComplete();
    }
  };

  const allCriticalUp = services.ollama && services.postgres;

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-3">
        {[
          { key: 'ollama' as const, label: 'Ollama (:11434)', role: lang === 'ar' ? 'نموذج LLM محلي' : 'Local LLM Inference' },
          { key: 'postgres' as const, label: 'Postgres+pgvector (:5432)', role: lang === 'ar' ? 'تخزين + بحث متجهي' : 'Relational + Vectors' },
          { key: 'redis' as const, label: 'Redis (:6379)', role: lang === 'ar' ? 'ذاكرة مؤقتة + طابور' : 'Cache + Job Queue' },
        ].map((svc) => {
          const up = services[svc.key];
          return (
            <button
              key={svc.key}
              type="button"
              aria-pressed={up}
              onClick={() => toggleService(svc.key)}
              className="rounded-xl border p-3 text-start text-xs transition-colors"
              style={{
                backgroundColor: up ? 'var(--color-surface-3)' : 'var(--color-error-bg)',
                borderColor: up ? 'var(--color-success)' : 'var(--color-error)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-text-primary)' }}>{svc.label}</span>
                <span className="font-bold" style={{ color: up ? 'var(--color-success)' : 'var(--color-error)' }}>
                  {up ? 'UP' : 'DOWN'}
                </span>
              </div>
              <p className="mt-1 text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>{svc.role}</p>
            </button>
          );
        })}
      </div>

      <div
        className="rounded-xl border p-4 text-xs sm:text-sm"
        style={{
          backgroundColor: allCriticalUp ? 'var(--color-success-bg)' : 'var(--color-warning-bg)',
          borderColor: 'var(--color-border-strong)',
        }}
      >
        <div className="flex items-start gap-2.5">
          <Server className="mt-0.5 h-4 w-4 shrink-0" style={{ color: allCriticalUp ? 'var(--color-success)' : 'var(--color-warning)' }} />
          <div className="space-y-1">
            <p className="font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {allCriticalUp
                ? services.redis
                  ? lang === 'ar'
                    ? '200 OK — خط RAG المحلي يعمل بالكامل مع تسريع Redis'
                    : '200 OK — Full local RAG stack healthy with Redis cache hit'
                  : lang === 'ar'
                    ? '200 OK (وضع متدهور) — Redis متوقف، الطلب ينجح لكن بزمن استجابة أبطأ'
                    : '200 OK (degraded) — Redis down; request succeeds without cache speedup'
                : lang === 'ar'
                  ? '503 Service Unavailable — خدمة حرجة متوقفة'
                  : '503 Service Unavailable — critical dependency unreachable'}
            </p>
            <p className="ltr-isolate font-mono text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
              {!services.postgres
                ? 'psycopg.OperationalError: connection refused at localhost:5432 (pgvector)'
                : !services.ollama
                  ? 'httpx.ConnectError: All connection attempts failed to http://localhost:11434'
                  : testedFailureAndFix
                    ? 'POST /ask -> 200 OK (vector retrieval 14ms + Ollama stream 320ms)'
                    : 'POST /ask -> 200 OK'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const InteractiveVisualizationBlock: React.FC<InteractiveVizProps> = ({
  vizId,
  goal,
  lang,
  completed,
  onComplete,
}) => {
  return (
    <div
      className="mt-5 space-y-4 rounded-2xl border p-4 sm:p-5"
      style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--color-accent-text)' }}>
          <Layers className="h-4 w-4" />
          <span>{lang === 'ar' ? 'محاكاة تفاعلية موجّهة' : 'Interactive Concept Simulation'}</span>
        </div>
        {completed && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: 'var(--color-success)' }}>
            <CheckCircle2 className="h-3.5 w-3.5" />
            {lang === 'ar' ? 'تم استكشاف المحاكاة' : 'Simulation explored'}
          </span>
        )}
      </div>

      <p className="text-xs sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
        <strong style={{ color: 'var(--color-text-primary)' }}>
          {lang === 'ar' ? 'الهدف: ' : 'Goal: '}
        </strong>
        {goal[lang]}
      </p>

      {vizId === 'filesystem-explorer' && <FilesystemExplorerViz lang={lang} onComplete={onComplete} />}
      {vizId === 'secret-leak-sim' && <SecretLeakSimViz lang={lang} onComplete={onComplete} />}
      {vizId === 'venv-uv-compare' && <VenvUvCompareViz lang={lang} onComplete={onComplete} />}
      {vizId === 'cpu-gpu-device' && <CpuGpuDeviceViz lang={lang} onComplete={onComplete} />}
      {vizId === 'docker-lifecycle' && <DockerLifecycleViz lang={lang} onComplete={onComplete} />}
      {vizId === 'local-ai-stack' && <LocalAiStackViz lang={lang} onComplete={onComplete} />}
      {vizId === 'vram-kv-cache-lab' && <VramKvCacheLab lang={lang} onComplete={onComplete} />}
      {vizId === 'vector-rag-space-2d' && <VectorRagSpace2dLab lang={lang} onComplete={onComplete} />}
      {vizId === 'token-attention-lens' && <TokenAttentionLensLab lang={lang} onComplete={onComplete} />}
      {vizId === 'fastapi-async-pipeline' && <FastApiAsyncPipelineLab lang={lang} onComplete={onComplete} />}
    </div>
  );
};
