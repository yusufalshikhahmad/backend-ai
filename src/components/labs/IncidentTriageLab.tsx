import React, { useState } from 'react';
import {
  AlertOctagon,
  FileCode2,
  Terminal,
  Monitor,
  CheckCircle2,
  Circle,
  RotateCcw,
  ShieldAlert,
  ClipboardCheck,
} from 'lucide-react';
import { Language, ShellMode } from '../../types/academy';
import { useAcademy } from '../../context/AcademyContext';
import {
  RAG_API_503_INCIDENT,
  createIncidentFs,
  readIncidentFile,
  runIncidentCommand,
  validatePostmortemText,
} from '../../engine/incidentEngine';
import { toWindowsPath } from '../../engine/terminalFs';

interface LogEntry {
  id: number;
  cwd: string;
  cmd: string;
  output: string;
  isError: boolean;
}

export const IncidentTriageLab: React.FC<{ lang: Language }> = ({ lang }) => {
  const { effectiveShellMode, learner, saveIncidentCompletion } = useAcademy();
  const [shellMode, setShellMode] = useState<ShellMode>(effectiveShellMode);
  const [fsState, setFsState] = useState(() => createIncidentFs(RAG_API_503_INCIDENT));
  const [activeFile, setActiveFile] = useState<string>(RAG_API_503_INCIDENT.files[0].path);
  const [cmdInput, setCmdInput] = useState<string>('');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [selectedHypothesis, setSelectedHypothesis] = useState<string>(
    learner.completedIncidents?.[RAG_API_503_INCIDENT.id]?.rootCauseId ?? ''
  );
  const [postmortem, setPostmortem] = useState<string>(
    learner.completedIncidents?.[RAG_API_503_INCIDENT.id]?.postmortem ?? ''
  );
  const [postmortemError, setPostmortemError] = useState<string>('');
  const [savedBanner, setSavedBanner] = useState<boolean>(
    Boolean(learner.completedIncidents?.[RAG_API_503_INCIDENT.id])
  );

  const isPowerShell = shellMode === 'powershell';
  const fixEval = RAG_API_503_INCIDENT.evaluateFix(fsState);
  const liveFile = readIncidentFile(fsState, activeFile, RAG_API_503_INCIDENT);
  const chosenHyp = RAG_API_503_INCIDENT.hypotheses.find((h) => h.id === selectedHypothesis);
  const rootCauseVerified = Boolean(chosenHyp?.isCorrect);
  const quickCmds = isPowerShell
    ? RAG_API_503_INCIDENT.quickCommandsWindows
    : RAG_API_503_INCIDENT.quickCommandsLinux;

  const execCmd = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const res = runIncidentCommand(fsState, trimmed, shellMode);
    if (res.clearScreen) {
      setLogs([]);
      setCmdInput('');
      return;
    }
    setFsState(res.nextState);
    setLogs((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), cwd: fsState.cwd, cmd: trimmed, output: res.output, isError: res.isError },
    ]);
    setCmdInput('');
  };

  const handleReset = () => {
    setFsState(createIncidentFs(RAG_API_503_INCIDENT));
    setLogs([]);
    setCmdInput('');
    setSavedBanner(false);
  };

  const handleSaveResolution = () => {
    const pmCheck = validatePostmortemText(postmortem);
    if (!pmCheck.valid) {
      setPostmortemError(pmCheck.reason?.[lang] ?? '');
      return;
    }
    setPostmortemError('');
    saveIncidentCompletion({
      incidentId: RAG_API_503_INCIDENT.id,
      rootCauseId: selectedHypothesis,
      postmortem: postmortem.trim(),
      solvedAt: Date.now(),
    });
    setSavedBanner(true);
  };

  const canResolve = fixEval.fixed && rootCauseVerified;

  return (
    <div data-testid="incident-triage-lab" className="space-y-5">
      {/* P1 Alert Banner */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 sm:p-5"
        style={{
          backgroundColor: savedBanner ? 'var(--color-success-bg)' : 'var(--color-danger-bg)',
          borderColor: savedBanner ? 'var(--color-success)' : 'var(--color-danger)',
        }}
      >
        <div className="flex items-start gap-3">
          {savedBanner ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-success)' }} />
          ) : (
            <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-danger)' }} />
          )}
          <div>
            <div
              className="text-sm font-bold sm:text-base"
              style={{ color: savedBanner ? 'var(--color-success)' : 'var(--color-danger)' }}
            >
              {savedBanner
                ? lang === 'ar'
                  ? 'تم إغلاق الحادث بنجاح (200 OK — الخدمة مستقرة ومؤمّنة)'
                  : 'Incident Resolved (200 OK — Service Restored & Hardened)'
                : RAG_API_503_INCIDENT.alertBanner[lang]}
            </div>
            <p className="mt-1 text-xs leading-relaxed sm:text-sm" style={{ color: 'var(--color-text-primary)' }}>
              {RAG_API_503_INCIDENT.brief[lang]}
            </p>
          </div>
        </div>

        {/* Shell Preview Switcher */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShellMode('bash')}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold"
            style={{
              backgroundColor: !isPowerShell ? 'var(--color-surface-1)' : 'transparent',
              borderColor: !isPowerShell ? 'var(--color-os-linux)' : 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          >
            <Terminal className="h-3.5 w-3.5" style={{ color: 'var(--color-os-linux)' }} />
            <span>Bash</span>
          </button>
          <button
            type="button"
            onClick={() => setShellMode('powershell')}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold"
            style={{
              backgroundColor: isPowerShell ? 'var(--color-surface-1)' : 'transparent',
              borderColor: isPowerShell ? 'var(--color-os-windows)' : 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          >
            <Monitor className="h-3.5 w-3.5" style={{ color: 'var(--color-os-windows)' }} />
            <span>PowerShell 7</span>
          </button>
        </div>
      </div>

      {/* Main Two-Zone Workbench */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Live File Inspector + Incident Terminal (7 cols) */}
        <div className="space-y-4 lg:col-span-7">
          {/* File Inspector */}
          <div
            className="overflow-hidden rounded-2xl border"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
          >
            <div
              className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5"
              style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                {RAG_API_503_INCIDENT.files.map((f) => {
                  const active = activeFile === f.path;
                  return (
                    <button
                      key={f.path}
                      type="button"
                      onClick={() => setActiveFile(f.path)}
                      className="ltr-isolate inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 font-mono text-xs font-semibold"
                      style={{
                        backgroundColor: active ? 'var(--color-surface-3)' : 'var(--color-surface-1)',
                        borderColor: active ? 'var(--color-accent)' : 'var(--color-border)',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      <FileCode2 className="h-3.5 w-3.5" style={{ color: 'var(--color-cyan)' }} />
                      <span>{isPowerShell ? f.windowsPath : f.path}</span>
                    </button>
                  );
                })}
              </div>
              <span
                className="ltr-isolate font-mono text-[11px] font-semibold"
                style={{
                  color:
                    activeFile === '.env' && liveFile.mode === '600'
                      ? 'var(--color-success)'
                      : activeFile === '.env'
                        ? 'var(--color-warning)'
                        : 'var(--color-text-muted)',
                }}
              >
                mode {liveFile.mode}
              </span>
            </div>
            <pre
              tabIndex={0}
              aria-label={isPowerShell ? activeFile.replace(/\//g, '\\') : activeFile}
              className="ltr-isolate max-h-48 overflow-auto whitespace-pre-wrap break-words p-4 font-mono text-xs leading-relaxed"
              style={{ backgroundColor: '#080B10', color: '#E2E8F0' }}
            >
              {liveFile.content}
            </pre>
          </div>

          {/* Embedded Incident Terminal */}
          <div
            className="overflow-hidden rounded-2xl border"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
          >
            <div
              className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5"
              style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
            >
              <span className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                {lang === 'ar' ? 'طرفية الاستجابة السريعة (On-Call Terminal)' : 'On-Call Remediation Terminal'}
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--color-surface-1)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{lang === 'ar' ? 'إعادة الحادث' : 'Reset Incident'}</span>
              </button>
            </div>

            <div
              className="ltr-isolate max-h-60 min-h-[175px] overflow-y-auto p-4 font-mono text-xs"
              style={{ backgroundColor: '#080B10', color: '#E2E8F0' }}
            >
              {logs.length === 0 && (
                <div className="mb-2 text-[#94A3B8]">
                  # Inspect logs/api.log, append OLLAMA_BASE_URL=http://localhost:11434 to .env, and lock .env mode to 600.
                </div>
              )}
              {logs.map((entry) => (
                <div key={entry.id} className="mb-2">
                  <div className="flex flex-wrap gap-1.5">
                    <span className={isPowerShell ? 'text-[#60A5FA]' : 'text-[#34D399]'}>
                      {isPowerShell ? `PS ${toWindowsPath(entry.cwd)}>` : `oncall:${entry.cwd}$`}
                    </span>
                    <span className="text-white">{entry.cmd}</span>
                  </div>
                  {entry.output && (
                    <pre
                      className="mt-0.5 whitespace-pre-wrap break-words"
                      style={{ color: entry.isError ? '#F87171' : '#CBD5E1' }}
                    >
                      {entry.output}
                    </pre>
                  )}
                </div>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  execCmd(cmdInput);
                }}
                className="flex items-center gap-1.5"
              >
                <span className={isPowerShell ? 'shrink-0 text-[#60A5FA]' : 'shrink-0 text-[#34D399]'}>
                  {isPowerShell ? `PS ${toWindowsPath(fsState.cwd)}>` : `oncall:${fsState.cwd}$`}
                </span>
                <input
                  data-testid="incident-terminal-input"
                  type="text"
                  value={cmdInput}
                  onChange={(e) => setCmdInput(e.target.value)}
                  placeholder={quickCmds[0]}
                  aria-label={lang === 'ar' ? 'أمر معالجة الحادث' : 'Incident remediation command'}
                  className="w-full bg-transparent font-mono text-xs text-white outline-none placeholder:text-[#94A3B8]"
                  spellCheck={false}
                  autoComplete="off"
                />
              </form>
            </div>

            {/* Quick Commands */}
            <div
              className="ltr-isolate flex flex-wrap items-center gap-2 border-t px-4 py-2.5"
              style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
            >
              <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>Quick run:</span>
              {quickCmds.map((qc, idx) => (
                <button
                  key={qc}
                  type="button"
                  data-testid={`incident-quick-${idx}`}
                  onClick={() => execCmd(qc)}
                  className="min-h-[36px] rounded-lg border px-2.5 py-1 font-mono text-[11px]"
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
        </div>

        {/* Right: Checklist + Root Cause + Postmortem (5 cols) */}
        <div
          className="space-y-4 rounded-2xl border p-5 lg:col-span-5"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
        >
          {/* Live Fix Checklist */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
              <ShieldAlert className="h-4 w-4" style={{ color: 'var(--color-accent-text)' }} />
              <span>{lang === 'ar' ? 'التحقق الحي من الإصلاح' : 'Live Remediation Verification'}</span>
            </div>
            {fixEval.checks.map((chk, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 rounded-xl border p-2.5 text-xs"
                style={{
                  backgroundColor: chk.passed ? 'var(--color-success-bg)' : 'var(--color-surface-2)',
                  borderColor: chk.passed ? 'var(--color-success)' : 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                {chk.passed ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--color-success)' }} />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--color-text-muted)' }} />
                )}
                <span>{chk.label[lang]}</span>
              </div>
            ))}
          </div>

          {/* Root Cause Hypothesis */}
          <div className="space-y-2 pt-1">
            <div className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar' ? '1. حدّد السبب الجذري (Root Cause)' : '1. Identify Root Cause'}
            </div>
            {RAG_API_503_INCIDENT.hypotheses.map((h) => {
              const chosen = selectedHypothesis === h.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  data-testid={`incident-hyp-${h.id}`}
                  onClick={() => setSelectedHypothesis(h.id)}
                  className="w-full rounded-xl border p-3 text-start text-xs leading-relaxed transition-colors"
                  style={{
                    backgroundColor: chosen
                      ? h.isCorrect
                        ? 'var(--color-success-bg)'
                        : 'var(--color-danger-bg)'
                      : 'var(--color-surface-2)',
                    borderColor: chosen
                      ? h.isCorrect
                        ? 'var(--color-success)'
                        : 'var(--color-danger)'
                      : 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <div className="font-semibold">{h.label[lang]}</div>
                  {chosen && (
                    <div
                      className="mt-1.5 text-[11px]"
                      style={{ color: h.isCorrect ? 'var(--color-success)' : 'var(--color-danger)' }}
                    >
                      {h.feedback[lang]}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Postmortem Logger */}
          <div className="space-y-2 pt-1">
            <label htmlFor="incident-postmortem" className="block text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar'
                ? '2. ملخص ما بعد الحادث (Postmortem — السبب، الإصلاح، الوقاية)'
                : '2. Postmortem Summary (Cause, Fix, Prevention)'}
            </label>
            <textarea
              id="incident-postmortem"
              data-testid="incident-postmortem-input"
              rows={3}
              value={postmortem}
              onChange={(e) => {
                setPostmortem(e.target.value);
                setPostmortemError('');
              }}
              placeholder={
                lang === 'ar'
                  ? 'السبب: فقدان OLLAMA_BASE_URL في .env وصلاحيات 644. الإصلاح: إضافة الرابط وقفل 600. الوقاية: فحص env في CI.'
                  : 'Cause: OLLAMA_BASE_URL omitted in .env with mode 644. Fix: appended URL & chmod 600. Prevention: startup env schema check.'
              }
              className="w-full rounded-xl border p-3 text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            />
            {postmortemError && (
              <p className="text-xs font-medium" style={{ color: 'var(--color-danger)' }}>
                {postmortemError}
              </p>
            )}
            <button
              type="button"
              data-testid="incident-resolve-btn"
              disabled={!canResolve}
              onClick={handleSaveResolution}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
              style={{ backgroundColor: '#047857' }}
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>
                {canResolve
                  ? lang === 'ar'
                    ? 'إغلاق الحادث وحفظ التقرير'
                    : 'Resolve Incident & Save Postmortem'
                  : lang === 'ar'
                    ? 'أكمل إصلاح .env واختر السبب الجذري أولاً'
                    : 'Complete .env fix & select root cause first'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
