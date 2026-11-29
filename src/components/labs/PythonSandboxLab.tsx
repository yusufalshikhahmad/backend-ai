import React, { useState } from 'react';
import {
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Code2,
  Cpu,
  ShieldCheck,
  EyeOff,
} from 'lucide-react';
import { Language } from '../../types/academy';
import { useAcademy } from '../../context/AcademyContext';
import {
  PYTHON_CHALLENGES,
  PythonExecutionResult,
  runDeterministicPythonChallenge,
  runPythonWithPyodideWorker,
} from '../../engine/pythonSandbox';

export const PythonSandboxLab: React.FC<{ lang: Language }> = ({ lang }) => {
  const { osProfile, learner, markPythonChallengeCompleted } = useAcademy();
  const [selectedId, setSelectedId] = useState<string>(PYTHON_CHALLENGES[0].id);
  const [codeByChallenge, setCodeByChallenge] = useState<Record<string, string>>(() =>
    Object.fromEntries(PYTHON_CHALLENGES.map((c) => [c.id, c.starterCode]))
  );
  const [resultByChallenge, setResultByChallenge] = useState<Record<string, PythonExecutionResult | undefined>>({});
  const [revealedHintsByChallenge, setRevealedHintsByChallenge] = useState<Record<string, number>>({});
  const [usePyodideWasm, setUsePyodideWasm] = useState<boolean>(false);
  const [running, setRunning] = useState<boolean>(false);

  const challenge = PYTHON_CHALLENGES.find((c) => c.id === selectedId) ?? PYTHON_CHALLENGES[0];
  const currentCode = codeByChallenge[challenge.id] ?? challenge.starterCode;
  const currentResult = resultByChallenge[challenge.id];
  const revealedHints = revealedHintsByChallenge[challenge.id] ?? 0;
  const completedIds = learner.completedPythonChallenges ?? [];
  const isCompleted = completedIds.includes(challenge.id);

  const handleRun = async () => {
    setRunning(true);
    try {
      const res = usePyodideWasm
        ? await runPythonWithPyodideWorker(challenge.id, currentCode, 4000)
        : runDeterministicPythonChallenge(challenge.id, currentCode);
      setResultByChallenge((prev) => ({ ...prev, [challenge.id]: res }));
      if (res.allPassed) {
        markPythonChallengeCompleted(challenge.id);
      }
    } finally {
      setRunning(false);
    }
  };

  const handleReset = () => {
    setCodeByChallenge((prev) => ({ ...prev, [challenge.id]: challenge.starterCode }));
    setResultByChallenge((prev) => ({ ...prev, [challenge.id]: undefined }));
  };

  const handleLoadReference = () => {
    setCodeByChallenge((prev) => ({ ...prev, [challenge.id]: challenge.referenceSolution }));
  };

  const lineCount = Math.max(8, currentCode.split('\n').length);

  return (
    <div data-testid="python-sandbox-lab" className="space-y-5">
      {/* Challenge Selector Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={lang === 'ar' ? 'تحديات بايثون' : 'Python Challenges'}>
          {PYTHON_CHALLENGES.map((c) => {
            const active = c.id === challenge.id;
            const done = completedIds.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`py-challenge-tab-${c.id}`}
                onClick={() => setSelectedId(c.id)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors sm:text-sm"
                style={{
                  backgroundColor: active ? 'var(--color-action-primary)' : 'var(--color-surface-1)',
                  borderColor: active ? 'var(--color-action-primary)' : done ? 'var(--color-success)' : 'var(--color-border)',
                  color: active ? 'var(--color-action-primary-fg)' : 'var(--color-text-primary)',
                }}
              >
                <span className="ltr-isolate font-mono text-[11px] opacity-85">{c.courseCode}</span>
                <span>{c.title[lang]}</span>
                {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: active ? 'var(--color-action-primary-fg)' : 'var(--color-success)' }} />}
              </button>
            );
          })}
        </div>

        <div className="text-xs font-semibold tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
          {lang === 'ar'
            ? `المُنجز: ${completedIds.length}/${PYTHON_CHALLENGES.length}`
            : `Solved: ${completedIds.length}/${PYTHON_CHALLENGES.length}`}
        </div>
      </div>

      {/* Two-Zone Sandbox IDE */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left/Right: Prompt, OS Note, Hints, Test Assertions (5 cols) */}
        <div
          className="space-y-4 rounded-2xl border p-5 lg:col-span-5"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--color-accent-text)' }}>
              <Code2 className="h-4 w-4" />
              <span className="ltr-isolate font-mono">{challenge.courseCode} · Python 3.12</span>
            </div>
            {isCompleted && (
              <span
                data-testid="py-challenge-verified"
                className="inline-flex items-center gap-1 text-xs font-bold"
                style={{ color: 'var(--color-success)' }}
              >
                <CheckCircle2 className="h-4 w-4" />
                {lang === 'ar' ? 'تم اجتياز كل الاختبارات' : 'All Tests Verified'}
              </span>
            )}
          </div>

          <h2 className="text-base font-bold sm:text-lg" style={{ color: 'var(--color-text-primary)' }}>
            {challenge.title[lang]}
          </h2>

          <p className="text-xs leading-relaxed sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            {challenge.objective[lang]}
          </p>

          {/* OS-Adaptive pathlib note */}
          <div
            className="rounded-xl border p-3 text-xs leading-relaxed"
            style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}
          >
            <strong style={{ color: 'var(--color-text-primary)' }}>
              {osProfile.track === 'windows'
                ? lang === 'ar'
                  ? 'مسار Windows + pathlib: '
                  : 'Windows + pathlib Note: '
                : lang === 'ar'
                  ? 'مسار Linux + pathlib: '
                  : 'Linux + pathlib Note: '}
            </strong>
            {challenge.osPathNote[osProfile.track][lang]}
          </div>

          {/* Progressive Hints */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {revealedHints < challenge.hints.length && (
                <button
                  type="button"
                  onClick={() =>
                    setRevealedHintsByChallenge((prev) => ({
                      ...prev,
                      [challenge.id]: Math.min(challenge.hints.length, revealedHints + 1),
                    }))
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--color-surface-2)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-warning)',
                  }}
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span className="tabular-nums">
                    {lang === 'ar'
                      ? `تلميح (${revealedHints}/${challenge.hints.length})`
                      : `Reveal Hint (${revealedHints}/${challenge.hints.length})`}
                  </span>
                </button>
              )}
              {revealedHints >= challenge.hints.length && (
                <button
                  type="button"
                  onClick={handleLoadReference}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--color-surface-2)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-cyan)',
                  }}
                >
                  {lang === 'ar' ? 'تحميل الحل المرجعي' : 'Load Reference Solution'}
                </button>
              )}
            </div>

            {revealedHints > 0 && (
              <div
                className="space-y-1.5 rounded-xl border p-3 text-xs"
                style={{ backgroundColor: 'var(--color-warning-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
              >
                {challenge.hints.slice(0, revealedHints).map((h, i) => (
                  <p key={i}>• {h[lang]}</p>
                ))}
              </div>
            )}
          </div>

          {/* Test Cases Breakdown */}
          <div className="space-y-2 pt-1">
            <div className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar' ? 'اختبارات التحقق الآلي (مرئية + مخفية)' : 'Automated Verification Suite (Visible + Hidden)'}
            </div>
            {challenge.tests.map((test) => {
              const res = currentResult?.testResults.find((r) => r.id === test.id);
              return (
                <div
                  key={test.id}
                  data-testid={`py-test-${test.id}`}
                  className="rounded-xl border p-3 text-xs"
                  style={{
                    backgroundColor: !res
                      ? 'var(--color-surface-2)'
                      : res.passed
                        ? 'var(--color-success-bg)'
                        : 'var(--color-danger-bg)',
                    borderColor: !res
                      ? 'var(--color-border)'
                      : res.passed
                        ? 'var(--color-success)'
                        : 'var(--color-danger)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                      {res ? (
                        res.passed ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--color-success)' }} />
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0" style={{ color: 'var(--color-danger)' }} />
                        )
                      ) : test.hidden ? (
                        <EyeOff className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--color-text-muted)' }} />
                      ) : (
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--color-text-muted)' }} />
                      )}
                      <span>{test.name[lang]}</span>
                    </div>
                    {res && (
                      <span
                        className="ltr-isolate font-mono text-[11px] font-bold"
                        style={{ color: res.passed ? 'var(--color-success)' : 'var(--color-danger)' }}
                      >
                        {res.passed ? 'PASS' : 'FAIL'}
                      </span>
                    )}
                  </div>
                  {res && !res.passed && (
                    <p className="mt-1.5 text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                      {test.failureHint[lang]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right/Left: Code Editor + Console (7 cols) */}
        <div
          className="flex flex-col overflow-hidden rounded-2xl border lg:col-span-7"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
        >
          {/* Editor Toolbar */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3"
            style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
          >
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="ltr-isolate font-mono font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                solution.py
              </span>
              <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>·</span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                <input
                  type="checkbox"
                  checked={usePyodideWasm}
                  onChange={(e) => setUsePyodideWasm(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#22D3EE]"
                />
                <Cpu className="h-3.5 w-3.5" style={{ color: 'var(--color-cyan)' }} />
                <span>{lang === 'ar' ? 'تشغيل Pyodide 3.12 WASM' : 'Pyodide 3.12 WASM Worker'}</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--color-surface-1)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{lang === 'ar' ? 'إعادة الكود' : 'Reset'}</span>
              </button>
              <button
                type="button"
                data-testid="py-run-btn"
                disabled={running}
                onClick={handleRun}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 text-xs font-bold transition-opacity hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-primary-fg)' }}
              >
                <Play className="h-3.5 w-3.5" />
                <span>
                  {running
                    ? lang === 'ar'
                      ? 'جارٍ التنفيذ...'
                      : 'Running...'
                    : lang === 'ar'
                      ? 'تشغيل الاختبارات (Ctrl+Enter)'
                      : 'Run Tests (Ctrl+Enter)'}
                </span>
              </button>
            </div>
          </div>

          {/* Code Editor Area (strictly LTR) */}
          <div className="ltr-isolate flex flex-1" style={{ backgroundColor: '#080B10' }}>
            <div
              aria-hidden="true"
              className="select-none border-r px-3 py-4 text-right font-mono text-xs leading-6 text-[#94A3B8]"
              style={{ borderColor: '#1E293B' }}
            >
              {Array.from({ length: lineCount }, (_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>
            <textarea
              data-testid="py-code-editor"
              aria-label={lang === 'ar' ? 'محرر كود بايثون' : 'Python code editor'}
              value={currentCode}
              onChange={(e) => setCodeByChallenge((prev) => ({ ...prev, [challenge.id]: e.target.value }))}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  void handleRun();
                }
              }}
              spellCheck={false}
              rows={Math.max(11, lineCount)}
              className="w-full resize-none bg-transparent p-4 font-mono text-xs leading-6 text-[#F8FAFC] outline-none sm:text-sm"
            />
          </div>

          {/* Console Output */}
          <div
            data-testid="py-console-output"
            className="ltr-isolate border-t p-4 font-mono text-xs"
            style={{ backgroundColor: '#0B111C', borderColor: '#1E293B', color: '#CBD5E1' }}
          >
            <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#94A3B8]">
              <span>
                Console Output
                {currentResult
                  ? ` (${currentResult.engine === 'pyodide_wasm' ? 'Pyodide 3.12 WASM' : 'Instant Local Verifier'} · ${currentResult.durationMs}ms)`
                  : ''}
              </span>
              {currentResult && (
                <span style={{ color: currentResult.allPassed ? '#34D399' : '#F87171' }}>
                  {currentResult.allPassed ? 'EXIT 0 — ALL TESTS PASSED' : 'EXIT 1 — TEST FAILURE'}
                </span>
              )}
            </div>
            {!currentResult ? (
              <div
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                className={lang === 'ar' ? 'font-sans text-xs text-[#94A3B8]' : 'text-[#94A3B8]'}
              >
                {lang === 'ar'
                  ? 'اضغط "تشغيل الاختبارات" أو Ctrl+Enter للتحقق الفوري (مع قاطع مهلة 4000ms للحلقات اللانهائية).'
                  : '# Click Run Tests or press Ctrl+Enter to verify (4000ms infinite-loop kill switch active).'}
              </div>
            ) : (
              <pre
                className="whitespace-pre-wrap break-words leading-relaxed"
                style={{ color: currentResult.error ? '#F87171' : '#E2E8F0' }}
              >
                {currentResult.error
                  ? currentResult.error
                  : currentResult.stdout || '(No stdout printed — check automated assertions on the left.)'}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
