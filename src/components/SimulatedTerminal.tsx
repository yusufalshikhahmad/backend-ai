import React, { useState, useRef, useEffect } from 'react';
import { Terminal, RotateCcw, Lightbulb, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Language, LocalizedText, TerminalExercise } from '../types/academy';
import {
  VNode,
  INITIAL_CWD,
  ALLOWLISTED_HELP_TEXT,
  createInitialFs,
  createInitialEnv,
  executeTerminalCommand,
  areRequiredFilesPresent,
  evaluateExerciseGoal,
} from '../engine/terminalFs';

interface HistoryEntry {
  id: number;
  cwd: string;
  cmd: string;
  output: string;
  isError?: boolean;
}

interface SimulatedTerminalProps {
  lang: Language;
  exercise?: TerminalExercise;
  goal?: LocalizedText;
  requiredFiles?: string[];
  hints?: LocalizedText[];
  onGoalComplete?: () => void;
  compact?: boolean;
  alreadyCompleted?: boolean;
}

export const SimulatedTerminal: React.FC<SimulatedTerminalProps> = ({
  lang,
  exercise,
  goal,
  requiredFiles = ['/home/engineer/ai-backend/services/agent-worker/README.md'],
  hints = [],
  onGoalComplete,
  compact = false,
  alreadyCompleted = false,
}) => {
  const effectiveGoal = exercise?.expectedResult ?? goal;
  const effectiveHints = exercise?.hints ?? hints;
  const initCwd = exercise?.initialCwd ?? INITIAL_CWD;

  const [fs, setFs] = useState<VNode>(() => createInitialFs(exercise?.initialFiles));
  const [cwd, setCwd] = useState(initCwd);
  const [env, setEnv] = useState<Record<string, string>>(() => createInitialEnv(exercise?.initialEnv));
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<HistoryEntry[]>([
    {
      id: 0,
      cwd: initCwd,
      cmd: 'help',
      output: ALLOWLISTED_HELP_TEXT,
    },
  ]);
  const [cmdLog, setCmdLog] = useState<string[]>([]);
  const [executedChronological, setExecutedChronological] = useState<string[]>([]);
  const [cmdIndex, setCmdIndex] = useState<number>(-1);
  const [revealedHints, setRevealedHints] = useState(0);
  const [completed, setCompleted] = useState(alreadyCompleted);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset terminal cleanly ONLY if switched to a different exercise
  useEffect(() => {
    const startCwd = exercise?.initialCwd ?? INITIAL_CWD;
    setFs(createInitialFs(exercise?.initialFiles));
    setCwd(startCwd);
    setEnv(createInitialEnv(exercise?.initialEnv));
    setHistory([
      {
        id: Date.now(),
        cwd: startCwd,
        cmd: 'help',
        output: ALLOWLISTED_HELP_TEXT,
      },
    ]);
    setCmdLog([]);
    setExecutedChronological([]);
    setCmdIndex(-1);
    setRevealedHints(0);
    setCompleted(alreadyCompleted);
    setInput('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise?.id]);

  useEffect(() => {
    if (alreadyCompleted) {
      setCompleted(true);
    }
  }, [alreadyCompleted]);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setCmdLog((prev) => [trimmed, ...prev]);
    const nextChronological = [...executedChronological, trimmed];
    setExecutedChronological(nextChronological);
    setCmdIndex(-1);

    const res = executeTerminalCommand(fs, cwd, trimmed, env);
    if (res.clearScreen) {
      setHistory([]);
      setInput('');
      return;
    }

    setFs(res.nextFs);
    setCwd(res.nextCwd);
    setEnv(res.nextEnv);
    setHistory((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), cwd, cmd: trimmed, output: res.output, isError: res.isError },
    ]);
    setInput('');

    const goalMet = exercise
      ? evaluateExerciseGoal(
          {
            fs: res.nextFs,
            cwd: res.nextCwd,
            env: res.nextEnv,
            commandHistory: nextChronological,
          },
          exercise.validationRules
        )
      : areRequiredFilesPresent(res.nextFs, requiredFiles);

    if (goalMet && !completed) {
      setCompleted(true);
      onGoalComplete?.();
    }
  };

  const handleReset = () => {
    const startCwd = exercise?.initialCwd ?? INITIAL_CWD;
    setFs(createInitialFs(exercise?.initialFiles));
    setCwd(startCwd);
    setEnv(createInitialEnv(exercise?.initialEnv));
    setHistory([
      {
        id: Date.now(),
        cwd: startCwd,
        cmd: 'reset',
        output: 'Virtual filesystem and environment restored to exercise initial state.',
      },
    ]);
    setCompleted(false);
    setExecutedChronological([]);
    setRevealedHints(0);
    setCmdIndex(-1);
    setInput('');
  };

  const quickCommands =
    exercise?.id === 'ex-aib100-env-config'
      ? ['cat .env.example', 'cat .gitignore', 'echo "MODEL_PORT=8080" > .env', 'export MODEL_PORT=8080', 'echo $MODEL_PORT']
      : exercise?.id === 'ex-aib100-logs-perms'
        ? ['cat logs/api.log | grep ERROR', 'chmod 600 .env', 'chmod +x scripts/start.sh', 'ls -la']
        : exercise?.id === 'ex-aib100-debug-crash'
          ? ['ps', 'tail -n 3 logs/api.log', 'cat .env', 'chmod 600 .env', 'export MODEL_API_KEY=local-dev-key']
          : ['pwd', 'ls -la', 'mkdir -p services/agent-worker', 'touch services/agent-worker/README.md'];

  return (
    <div
      className="overflow-hidden rounded-2xl border"
      style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
    >
      {/* Header */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3"
        style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
      >
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4" style={{ color: 'var(--color-cyan)' }} />
          <span className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {lang === 'ar' ? 'محاكي الطرفية الآمن (Virtual Linux)' : 'Safe Virtual Linux Terminal'}
          </span>
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
            style={{ backgroundColor: 'var(--color-surface-3)', color: 'var(--color-text-secondary)' }}
          >
            <ShieldCheck className="h-3 w-3" style={{ color: 'var(--color-success)' }} />
            {lang === 'ar' ? 'معزول بدون تنفيذ حقيقي' : 'Allowlisted sandbox'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {effectiveHints.length > 0 && revealedHints < effectiveHints.length && (
            <button
              type="button"
              onClick={() => setRevealedHints((h) => Math.min(effectiveHints.length, h + 1))}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors"
              style={{
                backgroundColor: 'var(--color-surface-1)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-warning)',
              }}
            >
              <Lightbulb className="h-3.5 w-3.5" />
              <span>
                {lang === 'ar' ? `تلميح (${revealedHints}/${effectiveHints.length})` : `Hint (${revealedHints}/${effectiveHints.length})`}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--color-surface-1)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'إعادة ضبط' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* Goal Banner */}
      {effectiveGoal && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs sm:text-sm"
          style={{
            backgroundColor: completed ? 'var(--color-success-bg)' : 'var(--color-surface-1)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex items-center gap-2">
            {completed && <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--color-success)' }} />}
            <span style={{ color: completed ? 'var(--color-success)' : 'var(--color-text-secondary)' }}>
              <strong className="font-semibold">{lang === 'ar' ? 'الهدف: ' : 'Goal: '}</strong>
              {effectiveGoal[lang]}
            </span>
          </div>
          {completed && (
            <span className="font-semibold" style={{ color: 'var(--color-success)' }}>
              {lang === 'ar' ? 'تم التحقق بنجاح' : 'Verified'}
            </span>
          )}
        </div>
      )}

      {/* Completion Explanation */}
      {completed && exercise?.completionExplanation && (
        <div
          role="status"
          className="border-b px-4 py-2.5 text-xs sm:text-sm"
          style={{ backgroundColor: 'var(--color-success-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
        >
          {exercise.completionExplanation[lang]}
        </div>
      )}

      {/* Progressive Hints */}
      {revealedHints > 0 && (
        <div
          className="border-b px-4 py-2.5 text-xs"
          style={{ backgroundColor: 'var(--color-warning-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
        >
          {effectiveHints.slice(0, revealedHints).map((h, idx) => (
            <div key={idx} className="py-0.5">
              • {h[lang]}
            </div>
          ))}
        </div>
      )}

      {/* Live Screen Reader Command Output Announcement */}
      <div className="sr-only" role="log" aria-live="polite">
        {history.length > 0
          ? `${history[history.length - 1].cmd}: ${history[history.length - 1].output}`
          : ''}
      </div>

      {/* Output Screen (always LTR for shell accuracy) */}
      <div
        onClick={() => inputRef.current?.focus()}
        className={`ltr-isolate cursor-text overflow-y-auto p-4 font-mono text-xs sm:text-sm ${
          compact ? 'max-h-60 min-h-[180px]' : 'max-h-80 min-h-[240px]'
        }`}
        style={{ backgroundColor: '#090B10', color: '#E2E8F0' }}
      >
        {history.map((item) => (
          <div key={item.id} className="mb-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[#42C98A]">engineer@aib-sandbox</span>
              <span className="text-[#8593A7]">:</span>
              <span className="text-[#36D6F4]">{item.cwd}</span>
              <span className="text-[#B2BECE]">$</span>
              <span className="text-[#F4F7FC]">{item.cmd}</span>
            </div>
            {item.output && (
              <pre
                className="mt-1 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed"
                style={{ color: item.isError ? '#FF6B78' : '#CBD5E1' }}
              >
                {item.output}
              </pre>
            )}
          </div>
        ))}

        {/* Prompt Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
          }}
          className="flex items-center gap-1.5"
        >
          <span className="shrink-0 text-[#42C98A]">engineer@aib-sandbox</span>
          <span className="shrink-0 text-[#8593A7]">:</span>
          <span className="shrink-0 text-[#36D6F4]">{cwd}</span>
          <span className="shrink-0 text-[#B2BECE]">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp' && cmdLog.length > 0) {
                e.preventDefault();
                const nextIdx = Math.min(cmdLog.length - 1, cmdIndex + 1);
                setCmdIndex(nextIdx);
                setInput(cmdLog[nextIdx]);
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (cmdIndex <= 0) {
                  setCmdIndex(-1);
                  setInput('');
                } else {
                  const nextIdx = cmdIndex - 1;
                  setCmdIndex(nextIdx);
                  setInput(cmdLog[nextIdx]);
                }
              }
            }}
            aria-label={lang === 'ar' ? 'أدخل أمر Linux في المحاكي' : 'Enter simulated Linux command'}
            placeholder="type a command (e.g. ls -la)..."
            className="w-full bg-transparent font-mono text-xs text-[#F4F7FC] outline-none placeholder:text-[#94A3B8] sm:text-sm"
            autoComplete="off"
            spellCheck={false}
          />
        </form>
      </div>

      {/* Quick-insert Chips */}
      <div
        className="ltr-isolate flex flex-wrap items-center gap-2 border-t px-4 py-2.5"
        style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
      >
        <span className="text-[11px] font-medium" style={{ color: 'var(--color-text-muted)' }}>
          Quick run:
        </span>
        {quickCommands.map((qc) => (
          <button
            key={qc}
            type="button"
            onClick={() => runCommand(qc)}
            className="min-h-[38px] rounded-lg border px-3 py-1.5 font-mono text-[11px] transition-colors hover:opacity-90"
            style={{
              backgroundColor: 'var(--color-surface-1)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            {qc}
          </button>
        ))}
      </div>
    </div>
  );
};
