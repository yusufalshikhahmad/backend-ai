import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_CWD,
  createInitialFs,
  createInitialEnv,
  resolvePath,
  executeTerminalCommand,
  areRequiredFilesPresent,
  evaluateExerciseGoal,
} from './terminalFs';
import { TERMINAL_EXERCISES } from '../data/terminalExercises';

test('resolvePath handles relative, parent .., and home ~ accurately', () => {
  assert.equal(resolvePath('/home/engineer/ai-backend', 'services/rag-api'), '/home/engineer/ai-backend/services/rag-api');
  assert.equal(resolvePath('/home/engineer/ai-backend/services/rag-api', '..'), '/home/engineer/ai-backend/services');
  assert.equal(resolvePath('/home/engineer/ai-backend', '~'), '/home/engineer');
  assert.equal(resolvePath('/home/engineer/ai-backend', '/etc'), '/etc');
});

test('ls -la reveals hidden dotfiles while ls hides them', () => {
  const fs = createInitialFs();
  const plain = executeTerminalCommand(fs, INITIAL_CWD, 'ls');
  assert.equal(plain.isError, false);
  assert.equal(plain.output.includes('.env.example'), false);

  const detailed = executeTerminalCommand(fs, INITIAL_CWD, 'ls -la');
  assert.equal(detailed.isError, false);
  assert.equal(detailed.output.includes('.env.example'), true);
});

test('mkdir -p and touch satisfy AIB-100 lab goal deterministically', () => {
  let fs = createInitialFs();
  let cwd = INITIAL_CWD;

  const target = ['/home/engineer/ai-backend/services/agent-worker/README.md'];
  assert.equal(areRequiredFilesPresent(fs, target), false);

  const mk = executeTerminalCommand(fs, cwd, 'mkdir -p services/agent-worker');
  assert.equal(mk.isError, false);
  fs = mk.nextFs;
  cwd = mk.nextCwd;

  const tch = executeTerminalCommand(fs, cwd, 'touch services/agent-worker/README.md');
  assert.equal(tch.isError, false);
  fs = tch.nextFs;

  assert.equal(areRequiredFilesPresent(fs, target), true);
});

test('disallowed commands outside sandbox allowlist are rejected safely', () => {
  const fs = createInitialFs();
  const res = executeTerminalCommand(fs, INITIAL_CWD, 'rm -rf /');
  assert.equal(res.isError, true);
  assert.ok(res.output.includes('not in the safe simulator allowlist'));
});

test('export, env, $VAR expansion, and redirection > / >> work safely in virtual state', () => {
  const fs = createInitialFs();
  const env = createInitialEnv();

  const exp = executeTerminalCommand(fs, INITIAL_CWD, 'export MODEL_PORT=8080', env);
  assert.equal(exp.isError, false);
  assert.equal(exp.nextEnv.MODEL_PORT, '8080');

  const echoVar = executeTerminalCommand(exp.nextFs, INITIAL_CWD, 'echo $MODEL_PORT', exp.nextEnv);
  assert.equal(echoVar.output, '8080');

  const writeEnv = executeTerminalCommand(exp.nextFs, INITIAL_CWD, 'echo "MODEL_PORT=8080" > .env', exp.nextEnv);
  assert.equal(writeEnv.isError, false);

  const appendEnv = executeTerminalCommand(writeEnv.nextFs, INITIAL_CWD, 'echo "APP_ENV=staging" >> .env', writeEnv.nextEnv);
  assert.equal(appendEnv.isError, false);

  const readEnv = executeTerminalCommand(appendEnv.nextFs, INITIAL_CWD, 'cat .env', appendEnv.nextEnv);
  assert.equal(readEnv.output, 'MODEL_PORT=8080\nAPP_ENV=staging');
});

test('chmod enforces mode 000 permission denial and supports 600/+x updates', () => {
  const fs = createInitialFs([
    { path: '/home/engineer/ai-backend/.env', mode: '000', content: 'SECRET=1' },
  ]);
  const denied = executeTerminalCommand(fs, INITIAL_CWD, 'cat .env');
  assert.equal(denied.isError, true);
  assert.ok(denied.output.includes('Permission denied'));

  const fixed = executeTerminalCommand(fs, INITIAL_CWD, 'chmod 600 .env');
  assert.equal(fixed.isError, false);

  const allowed = executeTerminalCommand(fixed.nextFs, INITIAL_CWD, 'cat .env');
  assert.equal(allowed.isError, false);
  assert.equal(allowed.output, 'SECRET=1');

  const execRes = executeTerminalCommand(fixed.nextFs, INITIAL_CWD, 'chmod +x scripts/start.sh');
  assert.equal(execRes.isError, false);
  assert.ok(execRes.output.includes('(755)'));
});

test('pipes, grep, head, tail, wc, and ps execute deterministically', () => {
  const fs = createInitialFs();
  const piped = executeTerminalCommand(fs, INITIAL_CWD, 'cat logs/api.log | grep ERROR | wc -l');
  assert.equal(piped.isError, false);
  assert.equal(piped.output.trim(), '2');

  const tailRes = executeTerminalCommand(fs, INITIAL_CWD, 'tail -n 2 logs/api.log');
  assert.equal(tailRes.isError, false);
  assert.equal(tailRes.output.split('\n').length, 2);

  const psRes = executeTerminalCommand(fs, INITIAL_CWD, 'ps');
  assert.equal(psRes.isError, false);
  assert.ok(psRes.output.includes('uvicorn'));
});

test('all 4 AIB-100 lab exercises pass evaluateExerciseGoal only after exact steps', () => {
  const runSequence = (exId: string, cmds: string[]) => {
    const ex = TERMINAL_EXERCISES[exId];
    let fs = createInitialFs(ex.initialFiles);
    let cwd = ex.initialCwd;
    let env = createInitialEnv(ex.initialEnv);
    const history: string[] = [];

    assert.equal(evaluateExerciseGoal({ fs, cwd, env, commandHistory: history }, ex.validationRules), false);

    for (const cmd of cmds) {
      const res = executeTerminalCommand(fs, cwd, cmd, env);
      assert.equal(res.isError, false, `Command failed in ${exId}: ${cmd} -> ${res.output}`);
      fs = res.nextFs;
      cwd = res.nextCwd;
      env = res.nextEnv;
      history.push(cmd);
    }

    assert.equal(evaluateExerciseGoal({ fs, cwd, env, commandHistory: history }, ex.validationRules), true);
  };

  runSequence('ex-aib100-nav-tree', [
    'ls -la',
    'mkdir -p services/agent-worker',
    'touch services/agent-worker/README.md',
  ]);

  runSequence('ex-aib100-env-config', [
    'echo "MODEL_PORT=8080" > .env',
    'export MODEL_PORT=8080',
  ]);

  runSequence('ex-aib100-logs-perms', [
    'cat logs/api.log | grep ERROR',
    'chmod 600 .env',
    'chmod +x scripts/start.sh',
  ]);

  runSequence('ex-aib100-debug-crash', [
    'ps',
    'chmod 600 .env',
    'export MODEL_API_KEY=local-dev-key',
  ]);
});

test('PowerShell 7 mode supports cmdlets, Windows paths, $env: variables, and cross-OS hints', () => {
  const fs = createInitialFs();
  const env = createInitialEnv();

  const loc = executeTerminalCommand(fs, INITIAL_CWD, 'Get-Location', env, 'powershell');
  assert.equal(loc.isError, false);
  assert.ok(loc.output.includes('C:\\Users\\engineer\\ai-backend'));

  const gci = executeTerminalCommand(fs, INITIAL_CWD, 'Get-ChildItem -Force', env, 'powershell');
  assert.equal(gci.isError, false);
  assert.ok(gci.output.includes('.env.example'));

  const setEnv = executeTerminalCommand(fs, INITIAL_CWD, '$env:MODEL_PORT = "8080"', env, 'powershell');
  assert.equal(setEnv.isError, false);
  assert.equal(setEnv.nextEnv.MODEL_PORT, '8080');

  const echoEnv = executeTerminalCommand(setEnv.nextFs, INITIAL_CWD, 'Write-Output $env:MODEL_PORT', setEnv.nextEnv, 'powershell');
  assert.equal(echoEnv.output, '8080');

  const pipeSearch = executeTerminalCommand(fs, INITIAL_CWD, 'Get-Content logs\\api.log | Select-String ERROR | Measure-Object -Line', env, 'powershell');
  assert.equal(pipeSearch.isError, false);
  assert.ok(pipeSearch.output.includes('2'));

  // Cross-OS hint when Bash chmod is run inside PowerShell mode
  const crossHint = executeTerminalCommand(fs, INITIAL_CWD, 'chmod 600 .env', env, 'powershell');
  assert.equal(crossHint.isError, true);
  assert.ok(crossHint.output.includes('icacls'));
});

test('all 4 AIB-100 lab exercises pass evaluateExerciseGoal in PowerShell 7 mode using Windows cmdlets', () => {
  const runPsSequence = (exId: string, cmds: string[]) => {
    const ex = TERMINAL_EXERCISES[exId];
    let fs = createInitialFs(ex.initialFiles);
    let cwd = ex.initialCwd;
    let env = createInitialEnv(ex.initialEnv);
    const history: string[] = [];

    assert.equal(evaluateExerciseGoal({ fs, cwd, env, commandHistory: history }, ex.validationRules), false);

    for (const cmd of cmds) {
      const res = executeTerminalCommand(fs, cwd, cmd, env, 'powershell');
      assert.equal(res.isError, false, `PowerShell command failed in ${exId}: ${cmd} -> ${res.output}`);
      fs = res.nextFs;
      cwd = res.nextCwd;
      env = res.nextEnv;
      history.push(cmd);
    }

    assert.equal(evaluateExerciseGoal({ fs, cwd, env, commandHistory: history }, ex.validationRules), true);
  };

  runPsSequence('ex-aib100-nav-tree', [
    'Get-ChildItem -Force',
    'New-Item -ItemType Directory -Force services\\agent-worker',
    'New-Item services\\agent-worker\\README.md',
  ]);

  runPsSequence('ex-aib100-env-config', [
    'Set-Content .env "MODEL_PORT=8080"',
    '$env:MODEL_PORT = "8080"',
  ]);

  runPsSequence('ex-aib100-logs-perms', [
    'Get-Content logs\\api.log | Select-String ERROR',
    'icacls .env /inheritance:r /grant:r engineer:F',
    'Set-ExecutionPolicy RemoteSigned -Scope CurrentUser',
  ]);

  runPsSequence('ex-aib100-debug-crash', [
    'Get-Process',
    'icacls .env /inheritance:r /grant:r engineer:F',
    '$env:MODEL_API_KEY = "local-dev-key"',
  ]);
});

