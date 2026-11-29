import { TerminalSeedFile, TerminalValidationRules } from '../types/academy';

export type VNode =
  | { type: 'dir'; mode?: string; children: Record<string, VNode> }
  | { type: 'file'; mode?: string; content: string };

export const INITIAL_CWD = '/home/engineer/ai-backend';

export const DEFAULT_VIRTUAL_ENV: Record<string, string> = {
  USER: 'engineer',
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
                    content: 'APP_ENV=development\nMODEL_PORT=8000\nLOG_LEVEL=info\n# Copy to .env and never commit real secrets',
                  },
                  '.gitignore': {
                    type: 'file',
                    mode: '644',
                    content: '.env\n__pycache__/\n.venv/\n*.log',
                  },
                  'README.md': {
                    type: 'file',
                    mode: '644',
                    content: '# AI Backend Workspace\nRun FastAPI services from src/main.py via scripts/start.sh',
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
                        content: '#!/usr/bin/env bash\n# Usage: chmod +x scripts/start.sh\nuvicorn src.main:app --host 0.0.0.0 --port 8000',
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

export function resolvePath(cwd: string, rawPath: string): string {
  const expanded =
    rawPath === '~' || rawPath.startsWith('~/')
      ? rawPath.replace('~', '/home/engineer')
      : rawPath;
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

function expandEnvVars(str: string, env: Record<string, string>): string {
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
  'Safe simulated terminal (allowlisted commands only): pwd, ls [-la] [dir], cd <dir>, mkdir [-p] <dir>, touch <file>, cat <file>, echo <text> [>|>> file], chmod <600|644|755|+x> <file>, export KEY=VAL, env, grep <pattern> [file], head [-n N] [file], tail [-n N] [file], wc [-l] [file], ps, whoami, clear, help (supports | pipe)';

const SIMULATED_PS_OUTPUT = [
  'PID   USER      STATUS   CMD',
  '101   engineer  running  python3 -m uvicorn src.main:app --host 0.0.0.0 --port 8000',
  '114   engineer  idle     python3 -m workers.embed_worker --concurrency 2',
  '129   engineer  stopped  bash scripts/healthcheck.sh (exit 1)',
].join('\n');

function executeSingleSegment(
  fs: VNode,
  cwd: string,
  env: Record<string, string>,
  rawSegment: string,
  stdin?: string
): CommandResult {
  // Handle output redirection (`>>` or `>`) safely inside virtual FS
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
          const val = expandEnvVars(pair.slice(eqIdx + 1), nextEnv);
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
      output = expandEnvVars(args.join(' '), nextEnv);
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
      output = `Command '${cmd}' is not in the safe simulator allowlist. Type 'help' to view supported commands.`;
      isError = true;
    }
  }

  if (!isError && redirectTarget && redirectMode) {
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
    output = `wrote ${abs}`;
  }

  return { nextFs, nextCwd, nextEnv, output, isError };
}

export function executeTerminalCommand(
  fs: VNode,
  cwd: string,
  rawCommand: string,
  env: Record<string, string> = DEFAULT_VIRTUAL_ENV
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
    const res = executeSingleSegment(curFs, curCwd, curEnv, pipeSegments[i], stdin);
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
      if (!state.commandHistory.some((c) => c.trim().includes(prefix))) {
        return false;
      }
    }
  }
  return true;
}
