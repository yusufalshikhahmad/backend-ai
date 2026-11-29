import React, { useState, useRef, useEffect } from 'react';
import { Terminal, RotateCcw, Lightbulb, CheckCircle2, ShieldCheck, Monitor, ArrowLeftRight } from 'lucide-react';
import { Language, LocalizedText, ShellMode, TerminalExercise } from '../types/academy';
import { useAcademy } from '../context/AcademyContext';
import {
  VNode,
  INITIAL_CWD,
  getHelpTextForShell,
  createInitialFs,
  createInitialEnv,
  executeTerminalCommand,
  areRequiredFilesPresent,
  evaluateExerciseGoal,
  toWindowsPath,
  getNode,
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
  shellMode?: ShellMode;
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
  shellMode: explicitShellMode,
}) => {
  const { effectiveShellMode } = useAcademy();
  const shellMode: ShellMode = explicitShellMode ?? effectiveShellMode;
  const isPowerShell = shellMode === 'powershell';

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
      output: getHelpTextForShell(shellMode),
    },
  ]);
  const [cmdLog, setCmdLog] = useState<string[]>([]);
  const [executedChronological, setExecutedChronological] = useState<string[]>([]);
  const [cmdIndex, setCmdIndex] = useState<number>(-1);
  const [revealedHints, setRevealedHints] = useState(0);
  const [completed, setCompleted] = useState(alreadyCompleted);
  const [showEquivalent, setShowEquivalent] = useState(false);
  const [tabSuggestions, setTabSuggestions] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const BASH_COMMANDS = ['pwd', 'ls', 'cd', 'mkdir', 'touch', 'cat', 'head', 'tail', 'grep', 'wc', 'echo', 'export', 'env', 'chmod', 'ps', 'clear', 'help'];
  const PS_COMMANDS = [
    'Get-Location',
    'Get-ChildItem',
    'Set-Location',
    'New-Item',
    'Get-Content',
    'Set-Content',
    'Add-Content',
    'Write-Output',
    'Select-String',
    'Measure-Object',
    'icacls',
    'Set-ExecutionPolicy',
    'Get-Process',
    'Get-NetTCPConnection',
    'Clear-Host',
    'help',
  ];

  const handleTabComplete = () => {
    const raw = input;
    const parts = raw.split(/\s+/);
    const endsWithSpace = /\s$/.test(raw);
    const token = endsWithSpace ? '' : parts[parts.length - 1] ?? '';

    let candidates: string[] = [];
    if (parts.length <= 1 && !endsWithSpace) {
      const cmdPool = isPowerShell ? PS_COMMANDS : BASH_COMMANDS;
      candidates = cmdPool.filter((c) => c.toLowerCase().startsWith(token.toLowerCase()));
    } else {
      const dirNode = getNode(fs, cwd);
      if (dirNode && dirNode.type === 'dir') {
        const names = Object.entries(dirNode.children).map(([name, child]) =>
          child.type === 'dir' ? `${name}${isPowerShell ? '\\' : '/'}` : name
        );
        candidates = names.filter((n) => n.toLowerCase().startsWith(token.toLowerCase()));
      }
    }

    if (candidates.length === 1) {
      const completedToken = candidates[0];
      const nextVal = endsWithSpace
        ? `${raw}${completedToken}`
        : `${parts.slice(0, -1).join(' ')}${parts.length > 1 ? ' ' : ''}${completedToken}`;
      setInput(nextVal);
      setTabSuggestions([]);
    } else if (candidates.length > 1) {
      setTabSuggestions(candidates.slice(0, 6));
    } else {
      setTabSuggestions([]);
    }
  };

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
        output: getHelpTextForShell(shellMode),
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

  // If the learner switches OS shell mid-session while only the initial help banner is shown, refresh help text without wiping progress!
  useEffect(() => {
    setHistory((prev) => {
      if (prev.length === 1 && prev[0].cmd === 'help') {
        return [{ ...prev[0], output: getHelpTextForShell(shellMode) }];
      }
      return prev;
    });
  }, [shellMode]);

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

    const res = executeTerminalCommand(fs, cwd, trimmed, env, shellMode);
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
        output: isPowerShell
          ? 'Virtual PowerShell 7 filesystem and $env: restored to exercise initial state.'
          : 'Virtual Linux filesystem and environment restored to exercise initial state.',
      },
    ]);
    setCompleted(false);
    setExecutedChronological([]);
    setRevealedHints(0);
    setCmdIndex(-1);
    setInput('');
  };

  const getCommandsForMode = (mode: ShellMode): string[] => {
    const ps = mode === 'powershell';
    return ps
      ? exercise?.id === 'ex-aib100-env-config'
        ? ['Get-Content .env.example', 'Set-Content .env "MODEL_PORT=8080"', '$env:MODEL_PORT = "8080"', 'Get-ChildItem Env:']
        : exercise?.id === 'ex-aib100-logs-perms'
          ? ['Get-Content logs\\api.log | Select-String ERROR', 'icacls .env /inheritance:r /grant:r engineer:F', 'Set-ExecutionPolicy RemoteSigned -Scope CurrentUser']
          : exercise?.id === 'ex-aib100-debug-crash'
            ? ['Get-Process', 'Get-Content logs\\api.log -Tail 3', 'icacls .env /inheritance:r /grant:r engineer:F', '$env:MODEL_API_KEY = "local-dev-key"']
            : ['Get-Location', 'Get-ChildItem -Force', 'New-Item -ItemType Directory -Force services\\agent-worker', 'New-Item services\\agent-worker\\README.md']
      : exercise?.id === 'ex-aib100-env-config'
        ? ['cat .env.example', 'cat .gitignore', 'echo "MODEL_PORT=8080" > .env', 'export MODEL_PORT=8080', 'echo $MODEL_PORT']
        : exercise?.id === 'ex-aib100-logs-perms'
          ? ['cat logs/api.log | grep ERROR', 'chmod 600 .env', 'chmod +x scripts/start.sh', 'ls -la']
          : exercise?.id === 'ex-aib100-debug-crash'
            ? ['ps', 'tail -n 3 logs/api.log', 'cat .env', 'chmod 600 .env', 'export MODEL_API_KEY=local-dev-key']
            : ['pwd', 'ls -la', 'mkdir -p services/agent-worker', 'touch services/agent-worker/README.md'];
  };

  const quickCommands =
    exercise?.quickCommands && exercise.quickCommands.length > 0
      ? exercise.quickCommands
      : getCommandsForMode(shellMode);
  const oppositeShellMode: ShellMode = isPowerShell ? 'bash' : 'powershell';
  const equivalentCommands = getCommandsForMode(oppositeShellMode);

  const renderPrompt = (path: string) => {
    if (isPowerShell) {
      return (
        <>
          <span className="shrink-0 font-semibold text-[#60A5FA]">PS {toWindowsPath(path)}&gt;</span>
        </>
      );
    }
    return (
      <>
        <span className="shrink-0 text-[#34D399]">engineer@aib-sandbox</span>
        <span className="shrink-0 text-[#64748B]">:</span>
        <span className="shrink-0 text-[#22D3EE]">{path}</span>
        <span className="shrink-0 text-[#94A3B8]">$</span>
      </>
    );
  };

  return (
    <div
      data-testid="simulated-terminal"
      data-shell-mode={shellMode}
      className="overflow-hidden rounded-2xl border"
      style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
    >
      {/* Header (Zero-Pill unboxed metadata) */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3"
        style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
      >
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          {isPowerShell ? (
            <Monitor className="h-4 w-4 shrink-0" style={{ color: 'var(--color-os-windows)' }} />
          ) : (
            <Terminal className="h-4 w-4 shrink-0" style={{ color: 'var(--color-os-linux)' }} />
          )}
          <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {isPowerShell
              ? lang === 'ar'
                ? 'محاكي PowerShell 7 الآمن'
                : 'Safe Virtual PowerShell 7'
              : lang === 'ar'
                ? 'محاكي Linux Bash الآمن'
                : 'Safe Virtual Linux Bash'}
          </span>
          <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>·</span>
          <span className="inline-flex items-center gap-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            <ShieldCheck className="h-3.5 w-3.5" style={{ color: 'var(--color-success)' }} />
            <span>{lang === 'ar' ? 'بيئة محاكاة معزولة' : 'Allowlisted sandbox'}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={showEquivalent}
            onClick={() => setShowEquivalent((s) => !s)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors"
            style={{
              backgroundColor: showEquivalent ? 'var(--color-surface-3)' : 'var(--color-surface-1)',
              borderColor: showEquivalent ? 'var(--color-cyan)' : 'var(--color-border)',
              color: showEquivalent ? 'var(--color-cyan)' : 'var(--color-text-secondary)',
            }}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>
              {isPowerShell
                ? lang === 'ar'
                  ? 'مكافئ Linux'
                  : 'Linux Equivalent'
                : lang === 'ar'
                  ? 'مكافئ Windows'
                  : 'Windows Equivalent'}
            </span>
          </button>
          {effectiveHints.length > 0 && revealedHints < effectiveHints.length && (
            <button
              type="button"
              onClick={() => setRevealedHints((h) => Math.min(effectiveHints.length, h + 1))}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors"
              style={{
                backgroundColor: 'var(--color-surface-1)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-warning)',
              }}
            >
              <Lightbulb className="h-3.5 w-3.5" />
              <span className="tabular-nums">
                {lang === 'ar' ? `تلميح (${revealedHints}/${effectiveHints.length})` : `Hint (${revealedHints}/${effectiveHints.length})`}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors"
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

      {/* Inline Cross-OS Equivalent Strip (non-destructive) */}
      {showEquivalent && (
        <div
          className="border-b px-4 py-2.5 text-xs"
          style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
        >
          <div className="mb-1.5 font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {isPowerShell
              ? lang === 'ar'
                ? 'المقابل في Linux Bash / WSL2 (للمقارنة دون مسح جلستك):'
                : 'Equivalent Linux Bash / WSL2 commands (reference without resetting):'
              : lang === 'ar'
                ? 'المقابل في Windows PowerShell 7 (للمقارنة دون مسح جلستك):'
                : 'Equivalent Windows PowerShell 7 commands (reference without resetting):'}
          </div>
          <div className="ltr-isolate flex flex-wrap gap-2">
            {equivalentCommands.map((cmd) => (
              <code
                key={cmd}
                className="rounded-md border px-2 py-1 font-mono text-[11px]"
                style={{
                  backgroundColor: 'var(--color-surface-1)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                {cmd}
              </code>
            ))}
          </div>
        </div>
      )}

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
          compact ? 'max-h-72 min-h-[210px]' : 'max-h-96 min-h-[260px]'
        }`}
        style={{ backgroundColor: '#080B10', color: '#E2E8F0' }}
      >
        {history.map((item) => (
          <div key={item.id} className="mb-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {renderPrompt(item.cwd)}
              <span className="text-[#F8FAFC]">{item.cmd}</span>
            </div>
            {item.output && (
              <pre
                className="mt-1 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed"
                style={{ color: item.isError ? '#F87171' : '#CBD5E1' }}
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
          {renderPrompt(cwd)}
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              if (tabSuggestions.length > 0) setTabSuggestions([]);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Tab') {
                e.preventDefault();
                handleTabComplete();
              } else if (e.key === 'ArrowUp' && cmdLog.length > 0) {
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
            aria-label={
              isPowerShell
                ? lang === 'ar'
                  ? 'أدخل أمر PowerShell في المحاكي'
                  : 'Enter simulated PowerShell command'
                : lang === 'ar'
                  ? 'أدخل أمر Linux في المحاكي'
                  : 'Enter simulated Linux command'
            }
            placeholder={
              isPowerShell
                ? 'Get-ChildItem -Force ... (Tab to autocomplete)'
                : 'ls -la ... (Tab to autocomplete)'
            }
            className="w-full bg-transparent font-mono text-xs text-[#F8FAFC] outline-none placeholder:text-[#94A3B8] sm:text-sm"
            autoComplete="off"
            spellCheck={false}
          />
        </form>
        {tabSuggestions.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[#94A3B8]">
            <span>Tab:</span>
            {tabSuggestions.map((cand) => (
              <span key={cand} className="font-mono text-[#22D3EE]">
                {cand}
              </span>
            ))}
          </div>
        )}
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
            className="min-h-[36px] rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors hover:opacity-90"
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
