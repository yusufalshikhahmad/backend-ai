import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parsePublicGitHubRepoUrl,
  evaluateRepoTreeAgainstRubric,
} from './githubVerifier.ts';

test('parsePublicGitHubRepoUrl accepts valid public HTTPS github.com URLs and normalizes .git suffix', () => {
  const res = parsePublicGitHubRepoUrl('https://github.com/yusufalshikhahmad/backend-ai.git');
  assert.equal(res.valid, true);
  if (res.valid) {
    assert.equal(res.owner, 'yusufalshikhahmad');
    assert.equal(res.repo, 'backend-ai');
    assert.equal(res.canonicalUrl, 'https://github.com/yusufalshikhahmad/backend-ai');
  }
});

test('parsePublicGitHubRepoUrl rejects SSRF attempts, non-GitHub hosts, http, ports, and traversal', () => {
  const badUrls = [
    'http://github.com/owner/repo',
    'https://127.0.0.1/owner/repo',
    'https://169.254.169.254/latest/meta-data',
    'https://localhost:3000/api/v1/health',
    'https://github.com:8443/owner/repo',
    'https://user:pass@github.com/owner/repo',
    'https://evil.com/github.com/owner/repo',
    'https://github.com/owner/..',
    'https://github.com/only-owner',
    'file:///etc/passwd',
  ];

  for (const url of badUrls) {
    const res = parsePublicGitHubRepoUrl(url);
    assert.equal(res.valid, false, `Expected URL to be rejected: ${url}`);
  }
});

test('evaluateRepoTreeAgainstRubric passes a clean AI engineering repository', () => {
  const report = evaluateRepoTreeAgainstRubric(
    'student',
    'aib-100-service',
    'main',
    [
      'README.md',
      '.gitignore',
      '.env.example',
      'pyproject.toml',
      'src/app.py',
      'configs/service.yaml',
    ],
    '__pycache__/\n.venv/\n.env\n'
  );

  assert.equal(report.verdict, 'pass');
  assert.equal(report.hasCriticalLeak, false);
  assert.equal(report.passedCount, 6);
  assert.equal(report.scorePercent, 100);
  const readmeCheck = report.checks.find((c) => c.id === 'has_readme');
  assert.equal(readmeCheck?.evidenceLinks[0]?.url, 'https://github.com/student/aib-100-service/blob/main/README.md');
});

test('evaluateRepoTreeAgainstRubric flags security_alert when .env or private key is committed', () => {
  const report = evaluateRepoTreeAgainstRubric(
    'student',
    'leaky-repo',
    'main',
    ['README.md', '.gitignore', '.env', 'src/main.py', 'requirements.txt'],
    'node_modules/\n'
  );

  assert.equal(report.verdict, 'security_alert');
  assert.equal(report.hasCriticalLeak, true);
  const leakCheck = report.checks.find((c) => c.id === 'no_env_leak');
  assert.equal(leakCheck?.passed, false);
  assert.equal(leakCheck?.evidenceLinks[0]?.path, '.env');
  const giCheck = report.checks.find((c) => c.id === 'gitignore_protects_env');
  assert.equal(giCheck?.passed, false);
});
