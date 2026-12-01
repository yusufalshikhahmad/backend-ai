import type { LocalizedText } from '../types/academy.ts';

export interface ParsedGitHubRepo {
  valid: true;
  owner: string;
  repo: string;
  canonicalUrl: string;
}

export interface InvalidGitHubRepo {
  valid: false;
  errorCode: 'EMPTY_URL' | 'INVALID_URL' | 'UNSUPPORTED_HOST' | 'INVALID_REPO_PATH';
  message: LocalizedText;
}

export type ParseGitHubUrlResult = ParsedGitHubRepo | InvalidGitHubRepo;

export interface RepoEvidenceLink {
  path: string;
  url: string;
}

export interface RepoRubricCheck {
  id:
    | 'no_env_leak'
    | 'gitignore_protects_env'
    | 'has_env_example'
    | 'has_readme'
    | 'has_structured_layout'
    | 'has_dependency_manifest';
  severity: 'critical' | 'required' | 'recommended';
  passed: boolean;
  label: LocalizedText;
  detail: LocalizedText;
  evidenceLinks: RepoEvidenceLink[];
}

export interface GitHubVerificationReport {
  owner: string;
  repo: string;
  canonicalUrl: string;
  defaultBranch: string;
  verifiedAt: string;
  totalFilesScanned: number;
  passedCount: number;
  totalChecks: number;
  scorePercent: number;
  hasCriticalLeak: boolean;
  verdict: 'pass' | 'needs_fixes' | 'security_alert';
  checks: RepoRubricCheck[];
}

const SEGMENT_REGEX = /^[A-Za-z0-9](?:[A-Za-z0-9_.-]{0,98}[A-Za-z0-9])?$/;

/**
 * Strictly parses and allowlists ONLY public HTTPS GitHub repository URLs.
 * Blocks private IPs, localhost, file://, credentials, custom ports, and path traversal.
 */
export function parsePublicGitHubRepoUrl(rawInput: string): ParseGitHubUrlResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      valid: false,
      errorCode: 'EMPTY_URL',
      message: {
        ar: 'أدخل رابط مستودع GitHub عام أولاً (مثل https://github.com/owner/repo).',
        en: 'Enter a public GitHub repository URL first (e.g. https://github.com/owner/repo).',
      },
    };
  }

  if (
    /[\u0000-\u001F\u007F\\]/.test(trimmed) ||
    /(?:^|\/)\.\.(?:\/|$)/.test(trimmed) ||
    /%2e/i.test(trimmed)
  ) {
    return {
      valid: false,
      errorCode: 'INVALID_REPO_PATH',
      message: {
        ar: 'اسم الحساب أو المستودع يحتوي على مسار أو محارف غير صالحة.',
        en: 'Repository URL contains disallowed path traversal or invalid characters.',
      },
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      errorCode: 'INVALID_URL',
      message: {
        ar: 'صيغة الرابط غير صحيحة. يجب أن يبدأ الرابط بـ https://github.com/',
        en: 'Invalid URL syntax. URL must start with https://github.com/',
      },
    };
  }

  if (
    parsed.protocol !== 'https:' ||
    parsed.hostname.toLowerCase() !== 'github.com' ||
    parsed.port !== '' ||
    parsed.username !== '' ||
    parsed.password !== ''
  ) {
    return {
      valid: false,
      errorCode: 'UNSUPPORTED_HOST',
      message: {
        ar: 'يُسمح فقط بروابط مستودعات GitHub العامة عبر HTTPS (https://github.com/owner/repo).',
        en: 'Only public HTTPS GitHub repository URLs (https://github.com/owner/repo) are permitted.',
      },
    };
  }

  const segments = parsed.pathname.split('/').filter(Boolean);
  if (segments.length < 2) {
    return {
      valid: false,
      errorCode: 'INVALID_REPO_PATH',
      message: {
        ar: 'الرابط يجب أن يتضمن اسم الحساب واسم المستودع مثل: https://github.com/owner/repo',
        en: 'URL must include both owner and repository name, e.g. https://github.com/owner/repo',
      },
    };
  }

  const owner = segments[0];
  const rawRepo = segments[1].endsWith('.git') ? segments[1].slice(0, -4) : segments[1];

  if (
    !SEGMENT_REGEX.test(owner) ||
    !SEGMENT_REGEX.test(rawRepo) ||
    owner.includes('..') ||
    rawRepo.includes('..')
  ) {
    return {
      valid: false,
      errorCode: 'INVALID_REPO_PATH',
      message: {
        ar: 'اسم الحساب أو المستودع يحتوي على محارف غير صالحة.',
        en: 'Repository owner or name contains invalid characters.',
      },
    };
  }

  return {
    valid: true,
    owner,
    repo: rawRepo,
    canonicalUrl: `https://github.com/${owner}/${rawRepo}`,
  };
}

function buildBlobUrl(owner: string, repo: string, branch: string, filePath: string): string {
  const encodedPath = filePath
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
  return `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/blob/${encodeURIComponent(branch)}/${encodedPath}`;
}

function isSecretLeakPath(filePath: string): boolean {
  const lower = filePath.toLowerCase();
  const base = lower.split('/').pop() ?? lower;
  if (
    base === '.env.example' ||
    base === '.env.sample' ||
    base === '.env.template' ||
    base.endsWith('.env.example') ||
    base.endsWith('.env.sample')
  ) {
    return false;
  }
  if (base === '.env' || base.startsWith('.env.')) return true;
  if (base === 'id_rsa' || base === 'id_ed25519' || base.endsWith('.pem') || base.endsWith('.key')) {
    return true;
  }
  return false;
}

function gitignoreProtectsEnv(content: string | null): boolean {
  if (!content) return false;
  return content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'))
    .some((line) => line === '.env' || line === '.env*' || line === '.env.*' || line === '*.env' || line === '/.env');
}

/**
 * Pure static rubric evaluator over a repository file list and optional .gitignore content.
 * Zero code execution — inspects metadata & structure only.
 */
export function evaluateRepoTreeAgainstRubric(
  owner: string,
  repo: string,
  defaultBranch: string,
  filePaths: string[],
  gitignoreContent: string | null,
  verifiedAt = new Date().toISOString()
): GitHubVerificationReport {
  const canonicalUrl = `https://github.com/${owner}/${repo}`;
  const link = (p: string): RepoEvidenceLink => ({
    path: p,
    url: buildBlobUrl(owner, repo, defaultBranch, p),
  });

  // 1. Secret / .env leak check (critical)
  const leakedFiles = filePaths.filter(isSecretLeakPath);
  const noEnvLeakPassed = leakedFiles.length === 0;

  // 2. .gitignore protects .env
  const gitignorePath = filePaths.find((p) => p === '.gitignore');
  const gitignoreOk = Boolean(gitignorePath) && gitignoreProtectsEnv(gitignoreContent);

  // 3. .env.example template exists
  const envExampleFiles = filePaths.filter((p) => {
    const base = (p.split('/').pop() ?? p).toLowerCase();
    return base === '.env.example' || base === '.env.sample' || base === '.env.template';
  });
  const hasEnvExample = envExampleFiles.length > 0;

  // 4. README.md documentation exists
  const readmeFiles = filePaths.filter((p) => p.toLowerCase() === 'readme.md' || p.toLowerCase().endsWith('/readme.md'));
  const hasReadme = readmeFiles.length > 0;

  // 5. Structured engineering directories (src/, app/, configs/, scripts/, tests/)
  const structuredMatches = filePaths.filter((p) =>
    /^(src|app|configs|config|scripts|tests|docs)\//i.test(p)
  );
  const hasStructuredLayout = structuredMatches.length > 0;

  // 6. Dependency / environment manifest
  const manifestFiles = filePaths.filter((p) => {
    const base = (p.split('/').pop() ?? p).toLowerCase();
    return (
      base === 'pyproject.toml' ||
      base === 'requirements.txt' ||
      base === 'uv.lock' ||
      base === 'package.json' ||
      base === 'dockerfile'
    );
  });
  const hasDependencyManifest = manifestFiles.length > 0;

  const checks: RepoRubricCheck[] = [
    {
      id: 'no_env_leak',
      severity: 'critical',
      passed: noEnvLeakPassed,
      label: {
        ar: 'خلو المستودع من ملفات أسرار مسرّبة (.env / مفاتيح خاصة)',
        en: 'No leaked secrets committed (.env / private keys)',
      },
      detail: noEnvLeakPassed
        ? {
            ar: 'ممتاز! لم يتم العثور على ملفات .env أو مفاتيح خاصة مرفوعة في شجرة المستودع.',
            en: 'Clean! No committed .env files or private key artifacts were found in the repository tree.',
          }
        : {
            ar: `تنبيه أمني: وُجد ${leakedFiles.length} ملف حسّاس مرفوع في المستودع. أزله فوراً ودوّر المفاتيح.`,
            en: `Security alert: Found ${leakedFiles.length} sensitive file(s) committed to Git. Remove immediately and rotate keys.`,
          },
      evidenceLinks: leakedFiles.slice(0, 5).map(link),
    },
    {
      id: 'gitignore_protects_env',
      severity: 'required',
      passed: gitignoreOk,
      label: {
        ar: 'ملف .gitignore يستبعد .env بوضوح',
        en: '.gitignore explicitly excludes .env secrets',
      },
      detail: gitignoreOk
        ? {
            ar: 'تم التحقق من وجود قاعدة استبعاد .env داخل .gitignore.',
            en: 'Verified .env exclusion rule inside .gitignore.',
          }
        : gitignorePath
          ? {
              ar: 'ملف .gitignore موجود لكنه لا يتضمن قاعدة صريحة لاستبعاد .env.',
              en: '.gitignore exists but does not explicitly ignore .env files.',
            }
          : {
              ar: 'لا يوجد ملف .gitignore في جذر المستودع.',
              en: 'No root .gitignore file was found in the repository.',
            },
      evidenceLinks: gitignorePath ? [link(gitignorePath)] : [],
    },
    {
      id: 'has_env_example',
      severity: 'recommended',
      passed: hasEnvExample,
      label: {
        ar: 'وجود قالب متغيرات بيئة آمن (.env.example)',
        en: 'Safe environment template present (.env.example)',
      },
      detail: hasEnvExample
        ? {
            ar: 'وُجد قالب متغيرات بيئة لتسهيل إعادة تشغيل الخدمة دون كشف الأسرار.',
            en: 'Environment variable template found for reproducible onboarding without leaking secrets.',
          }
        : {
            ar: 'يُستحسن إضافة .env.example لتوثيق المتغيرات المطلوبة دون قيم حساسة.',
            en: 'Add .env.example to document required environment variables without secret values.',
          },
      evidenceLinks: envExampleFiles.slice(0, 3).map(link),
    },
    {
      id: 'has_readme',
      severity: 'required',
      passed: hasReadme,
      label: {
        ar: 'وجود توثيق تشغيل واضح (README.md)',
        en: 'Clear engineering documentation (README.md)',
      },
      detail: hasReadme
        ? {
            ar: 'تم العثور على ملف README.md لتوثيق البنية وخطوات التشغيل.',
            en: 'README.md found documenting architecture and setup instructions.',
          }
        : {
            ar: 'لم يُعثر على README.md. أضف شرحاً للبنية وخطوات التشغيل والاختبار.',
            en: 'README.md is missing. Add architecture overview, setup, and run commands.',
          },
      evidenceLinks: readmeFiles.slice(0, 2).map(link),
    },
    {
      id: 'has_structured_layout',
      severity: 'required',
      passed: hasStructuredLayout,
      label: {
        ar: 'هيكل مجلدات هندسي منظّم (src/ أو configs/ أو scripts/)',
        en: 'Structured project layout (src/, configs/, scripts/, or tests/)',
      },
      detail: hasStructuredLayout
        ? {
            ar: 'المستودع يتبع تنظيماً معيارياً يفصل الشيفرة والإعدادات.',
            en: 'Repository follows modular directory separation for source, config, or tests.',
          }
        : {
            ar: 'لم تُرصد مجلدات قياسية مثل src/ أو configs/ أو scripts/. نظّم المشروع بمجلدات واضحة.',
            en: 'No standard src/, configs/, scripts/, or tests/ directory detected.',
          },
      evidenceLinks: structuredMatches.slice(0, 3).map(link),
    },
    {
      id: 'has_dependency_manifest',
      severity: 'required',
      passed: hasDependencyManifest,
      label: {
        ar: 'وجود ملف اعتماديات قابل لإعادة الإنتاج (pyproject.toml / requirements.txt / package.json)',
        en: 'Reproducible dependency manifest (pyproject.toml / requirements.txt / package.json)',
      },
      detail: hasDependencyManifest
        ? {
            ar: 'تم العثور على ملف إدارة اعتماديات يتيح إعادة بناء البيئة بثبات.',
            en: 'Dependency manifest found for deterministic environment reproduction.',
          }
        : {
            ar: 'أضف pyproject.toml أو requirements.txt أو package.json لضبط الاعتماديات.',
            en: 'Add pyproject.toml, requirements.txt, or package.json to lock dependencies.',
          },
      evidenceLinks: manifestFiles.slice(0, 3).map(link),
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const totalChecks = checks.length;
  const scorePercent = Math.round((passedCount / totalChecks) * 100);
  const hasCriticalLeak = !noEnvLeakPassed;
  const requiredPassed = checks
    .filter((c) => c.severity === 'required' || c.severity === 'critical')
    .every((c) => c.passed);

  const verdict: GitHubVerificationReport['verdict'] = hasCriticalLeak
    ? 'security_alert'
    : requiredPassed
      ? 'pass'
      : 'needs_fixes';

  return {
    owner,
    repo,
    canonicalUrl,
    defaultBranch,
    verifiedAt,
    totalFilesScanned: filePaths.length,
    passedCount,
    totalChecks,
    scorePercent,
    hasCriticalLeak,
    verdict,
    checks,
  };
}

export interface VerifyRepoError {
  ok: false;
  status: number;
  errorCode: string;
  message: LocalizedText;
}

export interface VerifyRepoSuccess {
  ok: true;
  report: GitHubVerificationReport;
}

export type VerifyRepoResult = VerifyRepoSuccess | VerifyRepoError;

async function fetchGitHubJson(url: string, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'ai-engineering-academy-rubric-verifier/1.0',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  try {
    return await fetch(url, {
      method: 'GET',
      headers,
      signal: controller.signal,
      redirect: 'follow',
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Verifies a public GitHub repository via GitHub REST API (metadata + tree + .gitignore only).
 * Strict SSRF allowlist: outbound requests ONLY target https://api.github.com/repos/{owner}/{repo}.
 */
export async function verifyPublicGitHubRepo(rawUrl: string): Promise<VerifyRepoResult> {
  const parsed = parsePublicGitHubRepoUrl(rawUrl);
  if (!parsed.valid) {
    return {
      ok: false,
      status: 400,
      errorCode: parsed.errorCode,
      message: parsed.message,
    };
  }

  const { owner, repo } = parsed;
  const repoApiBase = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

  try {
    const repoRes = await fetchGitHubJson(repoApiBase);
    if (repoRes.status === 404) {
      return {
        ok: false,
        status: 404,
        errorCode: 'REPO_NOT_FOUND',
        message: {
          ar: 'المستودع غير موجود أو مضبوط كـ Private. اجعله Public لتتمكن الأداة من فحصه.',
          en: 'Repository not found or is private. Make the repository public to verify it.',
        },
      };
    }
    if (repoRes.status === 403 || repoRes.status === 429) {
      return {
        ok: false,
        status: 429,
        errorCode: 'GITHUB_RATE_LIMIT',
        message: {
          ar: 'تم بلوغ حد طلبات GitHub API مؤقتاً. حاول مجدداً بعد دقيقة.',
          en: 'GitHub API rate limit reached temporarily. Please try again in a minute.',
        },
      };
    }
    if (!repoRes.ok) {
      return {
        ok: false,
        status: 502,
        errorCode: 'GITHUB_UPSTREAM_ERROR',
        message: {
          ar: 'تعذّر الاتصال بـ GitHub API حالياً. حاول مجدداً بعد قليل.',
          en: 'Unable to reach GitHub API right now. Please retry shortly.',
        },
      };
    }

    const repoMeta = (await repoRes.json()) as { default_branch?: string; private?: boolean };
    if (repoMeta.private) {
      return {
        ok: false,
        status: 403,
        errorCode: 'REPO_PRIVATE',
        message: {
          ar: 'المستودع خاص (Private). يُفحص فقط المستودعات العامة.',
          en: 'Repository is private. Only public repositories can be verified.',
        },
      };
    }

    const defaultBranch =
      typeof repoMeta.default_branch === 'string' && repoMeta.default_branch.length > 0
        ? repoMeta.default_branch
        : 'main';

    const treeRes = await fetchGitHubJson(
      `${repoApiBase}/git/trees/${encodeURIComponent(defaultBranch)}?recursive=1`
    );
    if (!treeRes.ok) {
      return {
        ok: false,
        status: 502,
        errorCode: 'TREE_FETCH_FAILED',
        message: {
          ar: 'تعذّر قراءة شجرة ملفات المستودع (قد يكون المستودع فارغاً بلا commits).',
          en: 'Could not read repository file tree (repository may be empty with no commits yet).',
        },
      };
    }

    const treeData = (await treeRes.json()) as {
      tree?: Array<{ path?: string; type?: string }>;
    };
    const filePaths = (treeData.tree ?? [])
      .filter((entry) => entry.type === 'blob' && typeof entry.path === 'string')
      .map((entry) => entry.path as string);

    let gitignoreContent: string | null = null;
    if (filePaths.includes('.gitignore')) {
      const giRes = await fetchGitHubJson(`${repoApiBase}/contents/.gitignore`);
      if (giRes.ok) {
        const giData = (await giRes.json()) as {
          content?: string;
          encoding?: string;
          size?: number;
        };
        if (
          giData.encoding === 'base64' &&
          typeof giData.content === 'string' &&
          (giData.size ?? 0) <= 32768
        ) {
          gitignoreContent = Buffer.from(giData.content, 'base64').toString('utf8');
        }
      }
    }

    const report = evaluateRepoTreeAgainstRubric(
      owner,
      repo,
      defaultBranch,
      filePaths,
      gitignoreContent
    );

    return { ok: true, report };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      status: isAbort ? 504 : 502,
      errorCode: isAbort ? 'GITHUB_TIMEOUT' : 'GITHUB_NETWORK_ERROR',
      message: {
        ar: isAbort
          ? 'انتهت مهلة الاتصال بـ GitHub API. حاول مجدداً.'
          : 'حدث خطأ في الاتصال بـ GitHub API. تحقق من الشبكة وحاول مجدداً.',
        en: isAbort
          ? 'GitHub API request timed out. Please retry.'
          : 'Network error while contacting GitHub API. Please retry.',
      },
    };
  }
}
