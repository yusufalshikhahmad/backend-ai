import { ShellMode, TerminalSeedFile, TerminalValidationRules } from '../types/academy';
import { formatPathForShell } from './osContentResolver';
import { getCrossOsCommandHint } from './commandTranslator';

export type VNode =
  | { type: 'dir'; mode?: string; children: Record<string, VNode> }
  | { type: 'file'; mode?: string; content: string };

export const INITIAL_CWD = '/home/engineer/ai-backend';

export function toWindowsPath(posixPath: string): string {
  return formatPathForShell(posixPath, 'powershell');
}

export function getHelpTextForShell(shellMode: ShellMode): string {
  if (shellMode === 'powershell') {
    return [
      'Safe Virtual PowerShell 7 Sandbox (AIB-100)',
      'Allowed cmdlets: Get-Location (pwd), Get-ChildItem (ls/dir), Set-Location (cd),',
      '  New-Item (mkdir), Get-Content (cat), Set-Content, Add-Content, Write-Output,',
      '  $env:KEY = "VAL", Get-ChildItem Env:, Select-String, Measure-Object,',
      '  icacls, Set-ExecutionPolicy, Get-Process, Get-NetTCPConnection, Clear-Host, help',
      'Tip: Pipes `|` and Windows paths like services\\agent-worker are fully supported.',
    ].join('\n');
  }
  return [
    'Safe Virtual Linux Bash Sandbox (AIB-100)',
    'Allowed commands: pwd, ls [-la], cd, mkdir [-p], touch, cat, head, tail, grep, wc,',
    '  echo [> / >>], export KEY=VAL, env, chmod [600/+x], ps, clear, help',
    'Tip: Pipes `|` and hidden dotfiles (.env) are supported.',
  ].join('\n');
}

export const DEFAULT_VIRTUAL_ENV: Record<string, string> = {
  USER: 'engineer',
  USERNAME: 'engineer',
  HOME: '/home/engineer',
  APP_ROOT: '/home/engineer/ai-backend',
  APP_ENV: 'development',
  PATH: '/usr/local/bin:/usr/bin:/bin',
};

export function createInitialEnv(customEnv?: Record<string, string>): Record<string, string> {
  return {
    ...DEFAULT_VIRTUAL_ENV,
    ...(customEnv ?? {}),
  };
}

export function setVirtualFile(
  root: VNode,
  absPath: string,
  content: string,
  mode: string = '644'
): void {
  const parts = absPath.split('/').filter(Boolean);
  const fileName = parts.pop();
  if (!fileName || root.type !== 'dir') return;

  let cur: VNode = root;
  for (const part of parts) {
    if (cur.type !== 'dir') return;
    if (!(part in cur.children)) {
      cur.children[part] = { type: 'dir', mode: '755', children: {} };
    }
    cur = cur.children[part];
  }
  if (cur.type === 'dir') {
    cur.children[fileName] = { type: 'file', mode, content };
  }
}

export function createInitialFs(customFiles?: TerminalSeedFile[]): VNode {
  const root: VNode = {
    type: 'dir',
    mode: '755',
    children: {
      home: {
        type: 'dir',
        mode: '755',
        children: {
          engineer: {
            type: 'dir',
            mode: '755',
            children: {
              'ai-backend': {
                type: 'dir',
                mode: '755',
                children: {
                  '.env.example': {
                    type: 'file',
                    mode: '644',
                    content:
                      'APP_ENV=development\nMODEL_PORT=8000\nLOG_LEVEL=info\n# Copy to .env and never commit real secrets',
                  },
                  '.gitignore': {
                    type: 'file',
                    mode: '644',
                    content: '.env\n__pycache__/\n.venv/\n*.log',
                  },
                  'README.md': {
                    type: 'file',
                    mode: '644',
                    content: '# AI Backend Workspace\nRun FastAPI services from src/main.py via scripts/start.sh (Linux) or scripts/start.ps1 (Windows)',
                  },
                  configs: {
                    type: 'dir',
                    mode: '755',
                    children: {
                      'model.yaml': {
                        type: 'file',
                        mode: '644',
                        content: 'model_name: qwen-2.5-7b-instruct\nmax_tokens: 1024\ntimeout_sec: 30',
                      },
                    },
                  },
                  scripts: {
                    type: 'dir',
                    mode: '755',
                    children: {
                      'start.sh': {
                        type: 'file',
                        mode: '644',
                        content:
                          '#!/usr/bin/env bash\n# Usage: chmod +x scripts/start.sh\nuvicorn src.main:app --host 0.0.0.0 --port 8000',
                      },
                      'start.ps1': {
                        type: 'file',
                        mode: '644',
                        content:
                          '# PowerShell 7 Startup Script\n# Usage: Set-ExecutionPolicy RemoteSigned -Scope CurrentUser\nuvicorn src.main:app --host 0.0.0.0 --port 8000',
                      },
                    },
                  },
                  logs: {
                    type: 'dir',
                    mode: '755',
                    children: {
                      'api.log': {
                        type: 'file',
                        mode: '644',
                        content: [
                          '2026-11-27T08:00:01Z INFO Booting FastAPI inference service',
                          '2026-11-27T08:00:02Z INFO Loaded config from configs/model.yaml',
                          '2026-11-27T08:01:14Z WARN High latency detected on /embed (410ms)',
                          '2026-11-27T08:02:09Z ERROR Missing MODEL_API_KEY in environment',
                          '2026-11-27T08:02:10Z ERROR Permission denied reading .env (mode 000)',
                          '2026-11-27T08:03:00Z INFO Health check /health returned 200 OK',
                        ].join('\n'),
                      },
                    },
                  },
                  src: {
                    type: 'dir',
                    mode: '755',
                    children: {
                      'main.py': {
                        type: 'file',
                        mode: '644',
                        content: 'from fastapi import FastAPI\napp = FastAPI(title="AIB-100 Service")',
                      },
                    },
                  },
                  services: {
                    type: 'dir',
                    mode: '755',
                    children: {},
                  },
                },
              },
            },
          },
        },
      },
    },
  };

  if (customFiles) {
    for (const f of customFiles) {
      setVirtualFile(root, f.path, f.content, f.mode ?? '644');
    }
  }

  return root;
}

export function cloneFs(node: VNode): VNode {
  if (node.type === 'file') return { type: 'file', mode: node.mode ?? '644', content: node.content };
  const children: Record<string, VNode> = {};
  for (const [k, v] of Object.entries(node.children)) {
    children[k] = cloneFs(v);
  }
  return { type: 'dir', mode: node.mode ?? '755', children };
}

function normalizeInputPath(rawPath: string): string {
  let p = rawPath.trim().replace(/\\/g, '/');
  if (/^c:\/users\/engineer(\/|$)/i.test(p)) {
    p = '/home/engineer' + p.slice('c:/users/engineer'.length);
  } else if (/^c:\//i.test(p)) {
    p = p.slice(2);
  }
  return p;
}

export function resolvePath(cwd: string, rawPath: string): string {
  const normalized = normalizeInputPath(rawPath);
  const expanded =
    normalized === '~' || normalized.startsWith('~/')
      ? normalized.replace('~', '/home/engineer')
      : normalized;
  const combined = expanded.startsWith('/') ? expanded : `${cwd}/${expanded}`;
  const parts = combined.split('/').filter(Boolean);
  const stack: string[] = [];
  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') {
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  return '/' + stack.join('/');
}

export function getNode(root: VNode, absPath: string): VNode | null {
  if (absPath === '/') return root;
  const parts = absPath.split('/').filter(Boolean);
  let cur: VNode = root;
  for (const p of parts) {
    if (cur.type !== 'dir' || !(p in cur.children)) return null;
    cur = cur.children[p];
  }
  return cur;
}

export function areRequiredFilesPresent(root: VNode, requiredFiles: string[]): boolean {
  if (requiredFiles.length === 0) return false;
  return requiredFiles.every((f) => getNode(root, f)?.type === 'file');
}

function formatModeString(node: VNode): string {
  const mode = node.mode ?? (node.type === 'dir' ? '755' : '644');
  const mapDigit = (d: string) => {
    const n = parseInt(d, 10);
    if (Number.isNaN(n)) return 'r--';
    return `${n & 4 ? 'r' : '-'}${n & 2 ? 'w' : '-'}${n & 1 ? 'x' : '-'}`;
  };
  const prefix = node.type === 'dir' ? 'd' : '-';
  const padded = mode.padStart(3, '0').slice(-3);
  return `${prefix}${mapDigit(padded[0])}${mapDigit(padded[1])}${mapDigit(padded[2])}`;
}

function formatPowerShellMode(node: VNode, name: string): string {
  const mode = node.mode ?? (node.type === 'dir' ? '755' : '644');
  const d = node.type === 'dir' ? 'd' : '-';
  const a = node.type === 'file' ? 'a' : '-';
  const h = name.startsWith('.') ? 'h' : '-';
  const r = mode === '000' ? 'r' : '-';
  return `${d}${a}${r}${h}--`;
}

function applyChmod(currentMode: string, spec: string): string | null {
  if (/^[0-7]{3}$/.test(spec)) return spec;
  if (spec === '+x') {
    const digits = currentMode.padStart(3, '0').split('').map((d) => parseInt(d, 10) | 1);
    return digits.join('');
  }
  if (spec === '-x') {
    const digits = currentMode.padStart(3, '0').split('').map((d) => parseInt(d, 10) & 6);
    return digits.join('');
  }
  return null;
}

function tokenizeArgs(segment: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < segment.length; i++) {
    const ch = segment[i];
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (current.length > 0) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }
  if (current.length > 0) tokens.push(current);
  return tokens;
}

function expandEnvVars(str: string, env: Record<string, string>, shellMode: ShellMode): string {
  if (shellMode === 'powershell') {
    const psExpanded = str
      .replace(/\$\(\s*\$env:([A-Za-z_][A-Za-z0-9_]*)\s*\)/gi, (_m, key: string) => env[key] ?? env[key.toUpperCase()] ?? '')
      .replace(/\$env:([A-Za-z_][A-Za-z0-9_]*)/gi, (_m, key: string) => env[key] ?? env[key.toUpperCase()] ?? '');
    return psExpanded;
  }
  return str.replace(/\$\{?([A-Za-z_][A-Za-z0-9_]*)\}?/g, (_m, key) => env[key] ?? '');
}

export interface CommandResult {
  nextFs: VNode;
  nextCwd: string;
  nextEnv: Record<string, string>;
  output: string;
  isError: boolean;
  clearScreen?: boolean;
}

export const ALLOWLISTED_HELP_TEXT =
  'Safe simulated Linux terminal (allowlisted commands only): pwd, ls [-la] [dir], cd <dir>, mkdir [-p] <dir>, touch <file>, cat <file>, echo <text> [>|>> file], chmod <600|644|755|+x> <file>, export KEY=VAL, env, grep <pattern> [file], head [-n N] [file], tail [-n N] [file], wc [-l] [file], ps, whoami, clear, help (supports | pipe)';

export const POWERSHELL_HELP_TEXT =
  'Safe simulated PowerShell 7 terminal (allowlisted cmdlets): Get-Location (pwd), Get-ChildItem [-Force] [dir|Env:], Set-Location (cd), New-Item [-ItemType Directory] [-Force] <path>, Get-Content [-Tail N] <file>, Set-Content <file> <text>, Write-Output, $env:KEY = "VAL", Select-String <pattern>, Measure-Object -Line, icacls .env /inheritance:r /grant:r ..., Set-ExecutionPolicy RemoteSigned -Scope CurrentUser, Get-Process, Get-NetTCPConnection, Clear-Host (cls), help (supports | pipe)';

const SIMULATED_PS_OUTPUT = [
  'PID   USER      STATUS   CMD',
  '101   engineer  running  python3 -m uvicorn src.main:app --host 0.0.0.0 --port 8000',
  '114   engineer  idle     python3 -m workers.embed_worker --concurrency 2',
  '129   engineer  stopped  bash scripts/healthcheck.sh (exit 1)',
].join('\n');

const SIMULATED_PWSH_PROCESS_OUTPUT = [
  'Id    ProcessName      Status    CommandLine',
  '--    -----------      ------    -----------',
  '101   python           Running   py -m uvicorn src.main:app --host 0.0.0.0 --port 8000',
  '114   python           Idle      py -m workers.embed_worker --concurrency 2',
  '129   pwsh             Exited    scripts\\healthcheck.ps1 (ExitCode 1)',
].join('\n');

const SIMULATED_PWSH_TCP_OUTPUT = [
  'LocalAddress   LocalPort   State    OwningProcess   Service',
  '------------   ---------   -----    -------------   -------',
  '127.0.0.1      8000        Listen   101             FastAPI (uvicorn)',
  '127.0.0.1      5432        Listen   410             PostgreSQL + pgvector (WSL2)',
  '127.0.0.1      11434       Listen   522             Ollama Local LLM',
].join('\n');

function applyRedirection(
  fs: VNode,
  nextFs: VNode,
  cwd: string,
  env: Record<string, string>,
  output: string,
  redirectTarget: string,
  redirectMode: 'overwrite' | 'append',
  shellMode: ShellMode
): CommandResult {
  const abs = resolvePath(cwd, redirectTarget);
  const parts = abs.split('/').filter(Boolean);
  const fileName = parts.pop();
  const parentPath = '/' + parts.join('/');
  const parent = getNode(nextFs, parentPath);
  if (!parent || parent.type !== 'dir' || !fileName) {
    return {
      nextFs: fs,
      nextCwd: cwd,
      nextEnv: env,
      output: `redirect: cannot write '${redirectTarget}': No such parent directory`,
      isError: true,
    };
  }
  const existing = parent.children[fileName];
  if (existing && existing.type === 'dir') {
    return {
      nextFs: fs,
      nextCwd: cwd,
      nextEnv: env,
      output: `redirect: '${redirectTarget}': Is a directory`,
      isError: true,
    };
  }
  const prevContent = existing?.type === 'file' && existing.content ? `${existing.content}\n` : '';
  const nextContent = redirectMode === 'append' ? `${prevContent}${output}` : output;
  parent.children[fileName] = {
    type: 'file',
    mode: existing?.type === 'file' ? existing.mode ?? '644' : '644',
    content: nextContent,
  };
  return {
    nextFs,
    nextCwd: cwd,
    nextEnv: env,
    output: `wrote ${formatPathForShell(abs, shellMode)}`,
    isError: false,
  };
}

function executePowerShellSegment(
  fs: VNode,
  cwd: string,
  env: Record<string, string>,
  rawSegment: string,
  stdin?: string
): CommandResult {
  let cmdPart = rawSegment.trim();
  let redirectMode: 'overwrite' | 'append' | null = null;
  let redirectTarget: string | null = null;

  const appendMatch = cmdPart.match(/^(.*?)\s*>>\s*([^\s]+)$/);
  const overwriteMatch = !appendMatch ? cmdPart.match(/^(.*?)\s*>\s*([^\s]+)$/) : null;
  if (appendMatch) {
    cmdPart = appendMatch[1].trim();
    redirectTarget = appendMatch[2].trim();
    redirectMode = 'append';
  } else if (overwriteMatch) {
    cmdPart = overwriteMatch[1].trim();
    redirectTarget = overwriteMatch[2].trim();
    redirectMode = 'overwrite';
  }

  // Handle PowerShell $env:KEY = "VALUE" assignment
  const envAssignMatch = cmdPart.match(/^\$env:([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+)$/i);
  if (envAssignMatch) {
    const key = envAssignMatch[1];
    let rawVal = envAssignMatch[2].trim();
    if (
      (rawVal.startsWith('"') && rawVal.endsWith('"')) ||
      (rawVal.startsWith("'") && rawVal.endsWith("'"))
    ) {
      rawVal = rawVal.slice(1, -1);
    }
    const expandedVal = expandEnvVars(rawVal, env, 'powershell');
    const nextEnv = { ...env, [key]: expandedVal };
    return {
      nextFs: cloneFs(fs),
      nextCwd: cwd,
      nextEnv,
      output: `$env:${key} = "${expandedVal}"`,
      isError: false,
    };
  }

  // Handle bare $env:KEY inspection
  const envReadMatch = cmdPart.match(/^\$env:([A-Za-z_][A-Za-z0-9_]*)$/i);
  if (envReadMatch) {
    const key = envReadMatch[1];
    return {
      nextFs: fs,
      nextCwd: cwd,
      nextEnv: env,
      output: env[key] ?? '',
      isError: false,
    };
  }

  const tokens = tokenizeArgs(cmdPart);
  if (tokens.length === 0) {
    return { nextFs: fs, nextCwd: cwd, nextEnv: env, output: '', isError: false };
  }

  const rawCmd = tokens[0];
  const cmd = rawCmd.toLowerCase();
  const args = tokens.slice(1);

  if (cmd === 'clear' || cmd === 'cls' || cmd === 'clear-host') {
    return { nextFs: fs, nextCwd: cwd, nextEnv: env, output: '', isError: false, clearScreen: true };
  }

  let output = '';
  let isError = false;
  let nextCwd = cwd;
  const nextFs = cloneFs(fs);
  const nextEnv = { ...env };

  switch (cmd) {
    case 'help':
    case 'get-help': {
      output = POWERSHELL_HELP_TEXT;
      break;
    }
    case 'whoami': {
      output = 'win-workstation\\engineer (simulated PowerShell 7 sandbox)';
      break;
    }
    case 'pwd':
    case 'gl':
    case 'get-location': {
      output = `Path\n----\n${formatPathForShell(cwd, 'powershell')}`;
      break;
    }
    case 'get-childitem':
    case 'gci':
    case 'dir':
    case 'ls': {
      const envDriveArg = args.find((a) => a.toLowerCase() === 'env:' || a.toLowerCase().startsWith('env:'));
      if (envDriveArg) {
        const lines = ['Name                 Value', '----                 -----'];
        for (const [k, v] of Object.entries(nextEnv).sort(([a], [b]) => a.localeCompare(b))) {
          lines.push(`${k.padEnd(20)} ${v}`);
        }
        output = lines.join('\n');
        break;
      }

      const showHidden = args.some((a) => {
        const low = a.toLowerCase();
        return low === '-force' || low === '-hidden' || (low.startsWith('-') && low.includes('a'));
      });
      const pathArg = args.find((a) => !a.startsWith('-'));
      const targetPath = pathArg ? resolvePath(cwd, pathArg) : cwd;
      const node = getNode(nextFs, targetPath);

      if (!node) {
        output = `Get-ChildItem: Cannot find path '${pathArg}' because it does not exist.`;
        isError = true;
      } else if (node.type === 'file') {
        const name = pathArg ?? targetPath;
        output = `Mode    Name\n----    ----\n${formatPowerShellMode(node, name)}  ${name}`;
      } else {
        const entries = Object.keys(node.children)
          .filter((name) => showHidden || !name.startsWith('.'))
          .sort();
        const lines = [
          `    Directory: ${formatPathForShell(targetPath, 'powershell')}`,
          '',
          'Mode    ACL / Permissions    Name',
          '----    -----------------    ----',
        ];
        for (const name of entries) {
          const child = node.children[name];
          const aclLabel =
            child.mode === '000'
              ? 'DENIED (locked)'
              : child.mode === '600'
                ? 'Owner:(R,W) Only'
                : child.mode === '755' && child.type === 'file'
                  ? 'Executable (R,W,X)'
                  : 'Standard';
          lines.push(`${formatPowerShellMode(child, name)}  ${aclLabel.padEnd(19)}  ${name}`);
        }
        output = entries.length > 0 ? lines.join('\n') : '(empty directory)';
      }
      break;
    }
    case 'set-location':
    case 'sl':
    case 'cd': {
      const targetArg = args.find((a) => !a.startsWith('-')) ?? '~';
      const targetPath = resolvePath(cwd, targetArg);
      const node = getNode(nextFs, targetPath);
      if (!node) {
        output = `Set-Location: Cannot find path '${targetArg}' because it does not exist.`;
        isError = true;
      } else if (node.type !== 'dir') {
        output = `Set-Location: '${targetArg}' is not a directory.`;
        isError = true;
      } else {
        nextCwd = targetPath;
        output = `→ ${formatPathForShell(nextCwd, 'powershell')}`;
      }
      break;
    }
    case 'mkdir':
    case 'new-item':
    case 'ni': {
      let itemType: 'file' | 'dir' = cmd === 'mkdir' ? 'dir' : 'file';
      let force = cmd === 'mkdir';
      let valueContent = '';
      const pathTargets: string[] = [];

      for (let i = 0; i < args.length; i++) {
        const low = args[i].toLowerCase();
        if (low === '-itemtype' || low === '-type') {
          const nextVal = args[i + 1]?.toLowerCase();
          if (nextVal === 'directory' || nextVal === 'dir') itemType = 'dir';
          else itemType = 'file';
          i++;
        } else if (low === '-force' || low === '-p') {
          force = true;
        } else if (low === '-path' || low === '-name') {
          if (args[i + 1]) {
            pathTargets.push(args[i + 1]);
            i++;
          }
        } else if (low === '-value') {
          if (args[i + 1]) {
            valueContent = expandEnvVars(args[i + 1], nextEnv, 'powershell');
            i++;
          }
        } else if (!args[i].startsWith('-')) {
          pathTargets.push(args[i]);
        }
      }

      if (pathTargets.length === 0) {
        output = `${rawCmd}: Missing -Path operand.`;
        isError = true;
        break;
      }

      const results: string[] = [];
      for (const target of pathTargets) {
        const abs = resolvePath(cwd, target);
        const parts = abs.split('/').filter(Boolean);
        if (itemType === 'dir') {
          let cur: VNode = nextFs;
          let failed = false;
          for (let idx = 0; idx < parts.length; idx++) {
            const part = parts[idx];
            if (cur.type !== 'dir') {
              results.push(`New-Item: Cannot create directory '${target}': Parent is not a directory.`);
              isError = true;
              failed = true;
              break;
            }
            if (!(part in cur.children)) {
              if (!force && idx < parts.length - 1) {
                results.push(`New-Item: Missing parent folder for '${target}' (pass -Force).`);
                isError = true;
                failed = true;
                break;
              }
              cur.children[part] = { type: 'dir', mode: '755', children: {} };
            }
            cur = cur.children[part];
          }
          if (!failed) results.push(`Created Directory: ${formatPathForShell(abs, 'powershell')}`);
        } else {
          const fileName = parts.pop();
          const parentPath = '/' + parts.join('/');
          let parent = getNode(nextFs, parentPath);
          if (!parent && force) {
            let cur: VNode = nextFs;
            for (const part of parts) {
              if (cur.type !== 'dir') break;
              if (!(part in cur.children)) {
                cur.children[part] = { type: 'dir', mode: '755', children: {} };
              }
              cur = cur.children[part];
            }
            parent = getNode(nextFs, parentPath);
          }
          if (!parent || parent.type !== 'dir' || !fileName) {
            results.push(`New-Item: Could not find parent directory for '${target}'.`);
            isError = true;
          } else {
            if (!(fileName in parent.children) || force) {
              parent.children[fileName] = { type: 'file', mode: '644', content: valueContent };
            }
            results.push(`Created File: ${formatPathForShell(abs, 'powershell')}`);
          }
        }
      }
      output = results.join('\n');
      break;
    }
    case 'get-content':
    case 'gc':
    case 'cat':
    case 'type': {
      let tailCount: number | null = null;
      let headCount: number | null = null;
      let fileArg: string | undefined;

      for (let i = 0; i < args.length; i++) {
        const low = args[i].toLowerCase();
        if ((low === '-tail' || low === '-last') && args[i + 1]) {
          const n = parseInt(args[i + 1], 10);
          if (!Number.isNaN(n) && n > 0) tailCount = n;
          i++;
        } else if ((low === '-head' || low === '-totalcount' || low === '-first') && args[i + 1]) {
          const n = parseInt(args[i + 1], 10);
          if (!Number.isNaN(n) && n > 0) headCount = n;
          i++;
        } else if (low === '-path' && args[i + 1]) {
          fileArg = args[i + 1];
          i++;
        } else if (!args[i].startsWith('-')) {
          fileArg = args[i];
        }
      }

      if (!fileArg) {
        if (stdin !== undefined) {
          const lines = stdin.split('\n');
          output = tailCount ? lines.slice(-tailCount).join('\n') : headCount ? lines.slice(0, headCount).join('\n') : stdin;
          break;
        }
        output = 'Get-Content: Missing file path.';
        isError = true;
        break;
      }

      const abs = resolvePath(cwd, fileArg);
      const node = getNode(nextFs, abs);
      if (!node) {
        output = `Get-Content: Cannot find path '${fileArg}' because it does not exist.`;
        isError = true;
      } else if (node.type === 'dir') {
        output = `Get-Content: '${fileArg}' is a directory.`;
        isError = true;
      } else if (node.mode === '000') {
        output = `Get-Content: Access to the path '${fileArg}' is denied (ACL locked). Fix with: icacls ${fileArg} /inheritance:r /grant:r "$($env:USERNAME):(R,W)"`;
        isError = true;
      } else {
        const lines = (node.content || '').split('\n');
        if (tailCount !== null) output = lines.slice(-tailCount).join('\n');
        else if (headCount !== null) output = lines.slice(0, headCount).join('\n');
        else output = node.content || '(empty file)';
      }
      break;
    }
    case 'set-content':
    case 'sc':
    case 'add-content':
    case 'ac': {
      let pathArg: string | undefined;
      let valArg: string | undefined;
      const positionals: string[] = [];
      for (let i = 0; i < args.length; i++) {
        const low = args[i].toLowerCase();
        if (low === '-path' && args[i + 1]) {
          pathArg = args[i + 1];
          i++;
        } else if (low === '-value' && args[i + 1]) {
          valArg = args[i + 1];
          i++;
        } else if (!args[i].startsWith('-')) {
          positionals.push(args[i]);
        }
      }
      const target = pathArg ?? positionals[0];
      const text = valArg ?? positionals.slice(pathArg ? 0 : 1).join(' ') ?? stdin ?? '';
      if (!target) {
        output = `${rawCmd}: Missing -Path operand.`;
        isError = true;
        break;
      }
      const expanded = expandEnvVars(text, nextEnv, 'powershell');
      const mode = cmd === 'add-content' || cmd === 'ac' ? 'append' : 'overwrite';
      return applyRedirection(fs, nextFs, cwd, nextEnv, expanded, target, mode, 'powershell');
    }
    case 'write-output':
    case 'echo': {
      output = expandEnvVars(args.join(' '), nextEnv, 'powershell');
      break;
    }
    case 'select-string':
    case 'sls': {
      let pattern: string | undefined;
      let fileArg: string | undefined;
      const caseSensitive = args.some((a) => a.toLowerCase() === '-casesensitive');

      for (let i = 0; i < args.length; i++) {
        const low = args[i].toLowerCase();
        if (low === '-pattern' && args[i + 1]) {
          pattern = args[i + 1];
          i++;
        } else if (low === '-path' && args[i + 1]) {
          fileArg = args[i + 1];
          i++;
        } else if (!args[i].startsWith('-')) {
          if (!pattern) pattern = args[i];
          else if (!fileArg) fileArg = args[i];
        }
      }

      if (!pattern) {
        output = 'Select-String: Missing search pattern (e.g. Select-String "ERROR").';
        isError = true;
        break;
      }

      let sourceText = '';
      if (fileArg) {
        const abs = resolvePath(cwd, fileArg);
        const node = getNode(nextFs, abs);
        if (!node || node.type !== 'file') {
          output = `Select-String: Cannot find file '${fileArg}'.`;
          isError = true;
          break;
        }
        sourceText = node.content;
      } else if (stdin !== undefined) {
        sourceText = stdin;
      } else {
        output = 'Select-String: Provide a -Path or pipe input (e.g. Get-Content logs\\api.log | Select-String "ERROR").';
        isError = true;
        break;
      }

      const matched = sourceText
        .split('\n')
        .filter((line) =>
          caseSensitive ? line.includes(pattern!) : line.toLowerCase().includes(pattern!.toLowerCase())
        );
      output = matched.join('\n');
      break;
    }
    case 'measure-object':
    case 'measure': {
      const linesOnly = args.some((a) => a.toLowerCase() === '-line');
      const sourceText = stdin ?? '';
      const lineCount = sourceText ? sourceText.split('\n').length : 0;
      const wordCount = sourceText.trim() ? sourceText.trim().split(/\s+/).length : 0;
      output = linesOnly ? `Lines\n-----\n${lineCount}` : `Lines: ${lineCount}, Words: ${wordCount}`;
      break;
    }
    case 'icacls': {
      const targetArg = args[0];
      if (!targetArg) {
        output = 'icacls: usage: icacls .env /inheritance:r /grant:r "$($env:USERNAME):(R,W)"';
        isError = true;
        break;
      }
      const abs = resolvePath(cwd, targetArg);
      const node = getNode(nextFs, abs);
      if (!node) {
        output = `icacls: ${targetArg}: The system cannot find the file specified.`;
        isError = true;
        break;
      }
      const hasRestrict = args.some((a) => a.toLowerCase().includes('/inheritance:r') || a.toLowerCase().includes('/grant'));
      if (hasRestrict) {
        node.mode = '600';
        output = `processed file: ${formatPathForShell(abs, 'powershell')}\nSuccessfully restricted ACL to current user (R,W) only (equivalent to POSIX 600).`;
      } else {
        output = `${formatPathForShell(abs, 'powershell')}  ${node.mode === '600' ? 'engineer:(R,W) [inheritance removed]' : node.mode === '000' ? '[ACCESS DENIED / LOCKED]' : 'Users:(R) engineer:(R,W)'}`;
      }
      break;
    }
    case 'set-executionpolicy': {
      const policy = args.find((a) => !a.startsWith('-'))?.toLowerCase();
      if (!policy || !['remotesigned', 'bypass', 'unrestricted'].includes(policy)) {
        output = 'Set-ExecutionPolicy: Try `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser`.';
        isError = true;
        break;
      }
      const shNode = getNode(nextFs, '/home/engineer/ai-backend/scripts/start.sh');
      const psNode = getNode(nextFs, '/home/engineer/ai-backend/scripts/start.ps1');
      if (shNode && shNode.type === 'file') shNode.mode = '755';
      if (psNode && psNode.type === 'file') psNode.mode = '755';
      output = `ExecutionPolicy updated to RemoteSigned for CurrentUser scope. Local startup scripts (scripts\\start.ps1) are now runnable.`;
      break;
    }
    case 'get-process':
    case 'gps':
    case 'ps': {
      output = SIMULATED_PWSH_PROCESS_OUTPUT;
      break;
    }
    case 'get-nettcpconnection': {
      output = SIMULATED_PWSH_TCP_OUTPUT;
      break;
    }
    default: {
      const crossHint = getCrossOsCommandHint(rawSegment, 'powershell');
      output = crossHint
        ? `PowerShell: '${rawCmd}' is not a Windows PowerShell cmdlet.\n${crossHint}`
        : `Command '${rawCmd}' is not in the safe PowerShell 7 simulator allowlist. Type 'help' to view supported cmdlets.`;
      isError = true;
    }
  }

  if (!isError && redirectTarget && redirectMode) {
    return applyRedirection(fs, nextFs, nextCwd, nextEnv, output, redirectTarget, redirectMode, 'powershell');
  }

  return { nextFs, nextCwd, nextEnv, output, isError };
}

function executeBashSegment(
  fs: VNode,
  cwd: string,
  env: Record<string, string>,
  rawSegment: string,
  stdin?: string
): CommandResult {
  let cmdPart = rawSegment.trim();
  let redirectMode: 'overwrite' | 'append' | null = null;
  let redirectTarget: string | null = null;

  const appendMatch = cmdPart.match(/^(.*?)\s*>>\s*([^\s]+)$/);
  const overwriteMatch = !appendMatch ? cmdPart.match(/^(.*?)\s*>\s*([^\s]+)$/) : null;
  if (appendMatch) {
    cmdPart = appendMatch[1].trim();
    redirectTarget = appendMatch[2].trim();
    redirectMode = 'append';
  } else if (overwriteMatch) {
    cmdPart = overwriteMatch[1].trim();
    redirectTarget = overwriteMatch[2].trim();
    redirectMode = 'overwrite';
  }

  const tokens = tokenizeArgs(cmdPart);
  if (tokens.length === 0) {
    return { nextFs: fs, nextCwd: cwd, nextEnv: env, output: '', isError: false };
  }

  const cmd = tokens[0];
  const args = tokens.slice(1);

  if (cmd === 'clear') {
    return { nextFs: fs, nextCwd: cwd, nextEnv: env, output: '', isError: false, clearScreen: true };
  }

  let output = '';
  let isError = false;
  let nextCwd = cwd;
  const nextFs = cloneFs(fs);
  const nextEnv = { ...env };

  switch (cmd) {
    case 'help': {
      output = ALLOWLISTED_HELP_TEXT;
      break;
    }
    case 'whoami': {
      output = 'engineer (simulated sandbox user)';
      break;
    }
    case 'pwd': {
      output = cwd;
      break;
    }
    case 'env': {
      output = Object.entries(nextEnv)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}=${v}`)
        .join('\n');
      break;
    }
    case 'export': {
      if (args.length === 0) {
        output = Object.entries(nextEnv)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([k, v]) => `declare -x ${k}="${v}"`)
          .join('\n');
        break;
      }
      const msgs: string[] = [];
      for (const pair of args) {
        const eqIdx = pair.indexOf('=');
        if (eqIdx <= 0) {
          msgs.push(`export: invalid format '${pair}'. Use KEY=VALUE`);
          isError = true;
        } else {
          const key = pair.slice(0, eqIdx).trim();
          const val = expandEnvVars(pair.slice(eqIdx + 1), nextEnv, 'bash');
          if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) {
            msgs.push(`export: invalid variable name '${key}'`);
            isError = true;
          } else {
            nextEnv[key] = val;
            msgs.push(`exported ${key}=${val}`);
          }
        }
      }
      output = msgs.join('\n');
      break;
    }
    case 'echo': {
      output = expandEnvVars(args.join(' '), nextEnv, 'bash');
      break;
    }
    case 'ps': {
      output = SIMULATED_PS_OUTPUT;
      break;
    }
    case 'ls': {
      const showHidden = args.some((a) => a.startsWith('-') && a.includes('a'));
      const longFmt = args.some((a) => a.startsWith('-') && a.includes('l'));
      const pathArg = args.find((a) => !a.startsWith('-'));
      const targetPath = pathArg ? resolvePath(cwd, pathArg) : cwd;
      const node = getNode(nextFs, targetPath);
      if (!node) {
        output = `ls: cannot access '${pathArg}': No such file or directory`;
        isError = true;
      } else if (node.type === 'file') {
        output = longFmt ? `${formatModeString(node)}  ${pathArg ?? targetPath}` : (pathArg ?? targetPath);
      } else {
        const entries = Object.keys(node.children)
          .filter((name) => showHidden || !name.startsWith('.'))
          .sort();
        if (longFmt) {
          const lines = showHidden ? ['drwxr-xr-x  .', 'drwxr-xr-x  ..'] : [];
          for (const name of entries) {
            const child = node.children[name];
            lines.push(`${formatModeString(child)}  ${name}`);
          }
          output = lines.join('\n') || '(empty directory)';
        } else {
          output = entries.join('  ') || '(empty)';
        }
      }
      break;
    }
    case 'cd': {
      const targetArg = args[0] ?? '~';
      const targetPath = resolvePath(cwd, targetArg);
      const node = getNode(nextFs, targetPath);
      if (!node) {
        output = `cd: ${targetArg}: No such file or directory`;
        isError = true;
      } else if (node.type !== 'dir') {
        output = `cd: ${targetArg}: Not a directory`;
        isError = true;
      } else {
        nextCwd = targetPath;
        output = `→ ${nextCwd}`;
      }
      break;
    }
    case 'mkdir': {
      const recursive = args.includes('-p');
      const dirArgs = args.filter((a) => !a.startsWith('-'));
      if (dirArgs.length === 0) {
        output = 'mkdir: missing operand';
        isError = true;
        break;
      }
      const results: string[] = [];
      for (const d of dirArgs) {
        const abs = resolvePath(cwd, d);
        const parts = abs.split('/').filter(Boolean);
        let cur: VNode = nextFs;
        let failed = false;
        for (let i = 0; i < parts.length; i++) {
          const part = parts[i];
          if (cur.type !== 'dir') {
            results.push(`mkdir: cannot create directory '${d}': Not a directory`);
            isError = true;
            failed = true;
            break;
          }
          if (!(part in cur.children)) {
            if (!recursive && i < parts.length - 1) {
              results.push(`mkdir: cannot create directory '${d}': No such file or directory (try -p)`);
              isError = true;
              failed = true;
              break;
            }
            cur.children[part] = { type: 'dir', mode: '755', children: {} };
          }
          cur = cur.children[part];
        }
        if (!failed) results.push(`created ${abs}`);
      }
      output = results.join('\n');
      break;
    }
    case 'touch': {
      const fileArgs = args.filter((a) => !a.startsWith('-'));
      if (fileArgs.length === 0) {
        output = 'touch: missing file operand';
        isError = true;
        break;
      }
      const msgs: string[] = [];
      for (const f of fileArgs) {
        const abs = resolvePath(cwd, f);
        const parts = abs.split('/').filter(Boolean);
        const fileName = parts.pop();
        const parentPath = '/' + parts.join('/');
        const parent = getNode(nextFs, parentPath);
        if (!parent || parent.type !== 'dir' || !fileName) {
          msgs.push(`touch: cannot touch '${f}': No such parent directory`);
          isError = true;
        } else {
          if (!(fileName in parent.children)) {
            parent.children[fileName] = { type: 'file', mode: '644', content: '' };
          }
          msgs.push(`touched ${abs}`);
        }
      }
      output = msgs.join('\n');
      break;
    }
    case 'chmod': {
      if (args.length < 2) {
        output = 'chmod: usage: chmod <600|644|755|+x> <file>';
        isError = true;
        break;
      }
      const [modeSpec, targetArg] = args;
      const abs = resolvePath(cwd, targetArg);
      const node = getNode(nextFs, abs);
      if (!node) {
        output = `chmod: cannot access '${targetArg}': No such file or directory`;
        isError = true;
      } else {
        const nextMode = applyChmod(node.mode ?? '644', modeSpec);
        if (!nextMode) {
          output = `chmod: unsupported mode '${modeSpec}' (try 600, 644, 755, +x, -x)`;
          isError = true;
        } else {
          node.mode = nextMode;
          output = `updated ${abs} permissions to ${formatModeString(node)} (${nextMode})`;
        }
      }
      break;
    }
    case 'cat': {
      const target = args[0];
      if (!target) {
        if (stdin !== undefined) {
          output = stdin;
          break;
        }
        output = 'cat: missing file operand';
        isError = true;
        break;
      }
      const abs = resolvePath(cwd, target);
      const node = getNode(nextFs, abs);
      if (!node) {
        output = `cat: ${target}: No such file or directory`;
        isError = true;
      } else if (node.type === 'dir') {
        output = `cat: ${target}: Is a directory`;
        isError = true;
      } else if (node.mode === '000') {
        output = `cat: ${target}: Permission denied (mode 000 — fix with chmod 600 ${target})`;
        isError = true;
      } else {
        output = node.content || '(empty file)';
      }
      break;
    }
    case 'grep': {
      const ignoreCase = args.includes('-i');
      const positional = args.filter((a) => !a.startsWith('-'));
      const pattern = positional[0];
      const fileArg = positional[1];
      if (!pattern) {
        output = 'grep: missing search pattern';
        isError = true;
        break;
      }
      let sourceText = '';
      if (fileArg) {
        const abs = resolvePath(cwd, fileArg);
        const node = getNode(nextFs, abs);
        if (!node || node.type !== 'file') {
          output = `grep: ${fileArg}: No such file`;
          isError = true;
          break;
        }
        sourceText = node.content;
      } else if (stdin !== undefined) {
        sourceText = stdin;
      } else {
        output = 'grep: provide a file path or pipe input (e.g. cat logs/api.log | grep ERROR)';
        isError = true;
        break;
      }

      const lines = sourceText.split('\n').filter((line) =>
        ignoreCase ? line.toLowerCase().includes(pattern.toLowerCase()) : line.includes(pattern)
      );
      output = lines.join('\n');
      break;
    }
    case 'head':
    case 'tail': {
      let count = 5;
      let fileArg: string | undefined;
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-n' && args[i + 1]) {
          const parsed = parseInt(args[i + 1], 10);
          if (!Number.isNaN(parsed) && parsed > 0) count = parsed;
          i++;
        } else if (!args[i].startsWith('-')) {
          fileArg = args[i];
        }
      }
      let sourceText = '';
      if (fileArg) {
        const abs = resolvePath(cwd, fileArg);
        const node = getNode(nextFs, abs);
        if (!node || node.type !== 'file') {
          output = `${cmd}: ${fileArg}: No such file`;
          isError = true;
          break;
        }
        sourceText = node.content;
      } else if (stdin !== undefined) {
        sourceText = stdin;
      } else {
        output = `${cmd}: missing file operand`;
        isError = true;
        break;
      }
      const lines = sourceText.split('\n');
      output = (cmd === 'head' ? lines.slice(0, count) : lines.slice(-count)).join('\n');
      break;
    }
    case 'wc': {
      const linesOnly = args.includes('-l');
      const fileArg = args.find((a) => !a.startsWith('-'));
      let sourceText = '';
      if (fileArg) {
        const abs = resolvePath(cwd, fileArg);
        const node = getNode(nextFs, abs);
        if (!node || node.type !== 'file') {
          output = `wc: ${fileArg}: No such file`;
          isError = true;
          break;
        }
        sourceText = node.content;
      } else if (stdin !== undefined) {
        sourceText = stdin;
      } else {
        output = 'wc: missing file operand';
        isError = true;
        break;
      }
      const lineCount = sourceText ? sourceText.split('\n').length : 0;
      const wordCount = sourceText.trim() ? sourceText.trim().split(/\s+/).length : 0;
      output = linesOnly ? `${lineCount}` : `${lineCount} lines, ${wordCount} words`;
      break;
    }
    default: {
      const crossHint = getCrossOsCommandHint(rawSegment, 'bash');
      output = crossHint
        ? `Command '${cmd}' is not a Linux Bash command.\n${crossHint}`
        : `Command '${cmd}' is not in the safe simulator allowlist. Type 'help' to view supported commands.`;
      isError = true;
    }
  }

  if (!isError && redirectTarget && redirectMode) {
    return applyRedirection(fs, nextFs, nextCwd, nextEnv, output, redirectTarget, redirectMode, 'bash');
  }

  return { nextFs, nextCwd, nextEnv, output, isError };
}

export function executeTerminalCommand(
  fs: VNode,
  cwd: string,
  rawCommand: string,
  env: Record<string, string> = DEFAULT_VIRTUAL_ENV,
  shellMode: ShellMode = 'bash'
): CommandResult {
  const trimmed = rawCommand.trim();
  if (!trimmed) {
    return { nextFs: fs, nextCwd: cwd, nextEnv: env, output: '', isError: false };
  }

  const pipeSegments = trimmed.split('|').map((s) => s.trim());
  if (pipeSegments.some((s) => s.length === 0)) {
    return {
      nextFs: fs,
      nextCwd: cwd,
      nextEnv: env,
      output: 'syntax error near unexpected token `|`',
      isError: true,
    };
  }

  let curFs = fs;
  let curCwd = cwd;
  let curEnv = env;
  let stdin: string | undefined = undefined;

  for (let i = 0; i < pipeSegments.length; i++) {
    const res: CommandResult =
      shellMode === 'powershell'
        ? executePowerShellSegment(curFs, curCwd, curEnv, pipeSegments[i], stdin)
        : executeBashSegment(curFs, curCwd, curEnv, pipeSegments[i], stdin);
    if (res.clearScreen) {
      return res;
    }
    if (res.isError) {
      return res;
    }
    curFs = res.nextFs;
    curCwd = res.nextCwd;
    curEnv = res.nextEnv;
    stdin = res.output;
  }

  return {
    nextFs: curFs,
    nextCwd: curCwd,
    nextEnv: curEnv,
    output: stdin ?? '',
    isError: false,
  };
}

export function evaluateExerciseGoal(
  state: {
    fs: VNode;
    cwd: string;
    env: Record<string, string>;
    commandHistory: string[];
  },
  rules: TerminalValidationRules
): boolean {
  if (rules.requiredFiles && rules.requiredFiles.length > 0) {
    if (!areRequiredFilesPresent(state.fs, rules.requiredFiles)) return false;
  }
  if (rules.fileContentChecks) {
    for (const check of rules.fileContentChecks) {
      const node = getNode(state.fs, check.path);
      if (!node || node.type !== 'file' || !node.content.includes(check.includes)) {
        return false;
      }
    }
  }
  if (rules.requiredModes) {
    for (const m of rules.requiredModes) {
      const node = getNode(state.fs, m.path);
      if (!node || (node.mode ?? '644') !== m.mode) {
        return false;
      }
    }
  }
  if (rules.requiredEnv) {
    for (const [k, v] of Object.entries(rules.requiredEnv)) {
      if (state.env[k] !== v) return false;
    }
  }
  if (rules.requiredCwd && state.cwd !== rules.requiredCwd) {
    return false;
  }
  if (rules.requiredCommands) {
    for (const prefix of rules.requiredCommands) {
      if (!state.commandHistory.some((c) => c.trim().toLowerCase().includes(prefix.toLowerCase()))) {
        return false;
      }
    }
  }
  if (rules.requiredCommandGroups) {
    for (const group of rules.requiredCommandGroups) {
      const groupMatched = group.some((candidate) =>
        state.commandHistory.some((c) => c.trim().toLowerCase().includes(candidate.toLowerCase()))
      );
      if (!groupMatched) return false;
    }
  }
  return true;
}
