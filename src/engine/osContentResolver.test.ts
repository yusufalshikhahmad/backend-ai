import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getEffectiveShellMode,
  formatPathForShell,
  resolveLessonForOs,
  resolveQuestionForOs,
  resolveExerciseForOs,
  resolveProjectForOs,
} from './osContentResolver';
import { LESSONS, PROJECTS, QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { TERMINAL_EXERCISES } from '../data/terminalExercises';
import { LearnerOsProfile } from '../types/academy';

const LINUX_PROFILE: LearnerOsProfile = {
  track: 'linux',
  windowsMode: 'powershell_with_wsl_bridge',
  onboardingCompleted: true,
  selectedAt: null,
};

const WINDOWS_PS_PROFILE: LearnerOsProfile = {
  track: 'windows',
  windowsMode: 'powershell_with_wsl_bridge',
  onboardingCompleted: true,
  selectedAt: null,
};

const WINDOWS_WSL_PROFILE: LearnerOsProfile = {
  track: 'windows',
  windowsMode: 'wsl2_ubuntu',
  onboardingCompleted: true,
  selectedAt: null,
};

test('getEffectiveShellMode maps OS track and Windows mode deterministically', () => {
  assert.equal(getEffectiveShellMode('linux', 'powershell_with_wsl_bridge'), 'bash');
  assert.equal(getEffectiveShellMode('windows', 'powershell_with_wsl_bridge'), 'powershell');
  assert.equal(getEffectiveShellMode('windows', 'wsl2_ubuntu'), 'bash');
});

test('formatPathForShell converts canonical POSIX paths to Windows paths in PowerShell mode', () => {
  assert.equal(
    formatPathForShell('/home/engineer/ai-backend/services/rag-api', 'powershell'),
    'C:\\Users\\engineer\\ai-backend\\services\\rag-api'
  );
  assert.equal(
    formatPathForShell('/home/engineer/ai-backend/services/rag-api', 'bash'),
    '/home/engineer/ai-backend/services/rag-api'
  );
});

test('resolveLessonForOs adapts AIB-100 lessons to Windows PowerShell while keeping canonical IDs 100% identical', () => {
  const rawLesson = LESSONS['aib-100-linux-files-terminal'];
  const linuxResolved = resolveLessonForOs(rawLesson, LINUX_PROFILE);
  const winResolved = resolveLessonForOs(rawLesson, WINDOWS_PS_PROFILE);
  const wslResolved = resolveLessonForOs(rawLesson, WINDOWS_WSL_PROFILE);

  assert.equal(linuxResolved.slug, winResolved.slug);
  assert.deepEqual(
    linuxResolved.blocks.map((b) => b.id),
    winResolved.blocks.map((b) => b.id)
  );

  // Windows PowerShell variant adapts titles, code language, and adds wslBridgeNote
  assert.ok(winResolved.title.en.toLowerCase().includes('powershell'));
  assert.ok(winResolved.wslBridgeNote?.en.length);
  const codeBlock = winResolved.blocks.find((b) => b.type === 'code');
  assert.equal(codeBlock?.language, 'powershell');

  // WSL2 Ubuntu keeps Linux commands while preserving WSL2 bridge note
  assert.equal(wslResolved.title.en, rawLesson.title.en);
  assert.ok(wslResolved.wslBridgeNote?.en.length);
});

test('resolveQuestionForOs, resolveExerciseForOs, and resolveProjectForOs preserve IDs and apply Windows overrides', () => {
  const rawQ = QUIZ_QUESTIONS['q-aib100-pwd-vs-ls'];
  const winQ = resolveQuestionForOs(rawQ, WINDOWS_PS_PROFILE);
  assert.equal(winQ.id, rawQ.id);
  assert.ok(winQ.prompt.en.includes('Get-Location') || winQ.prompt.en.includes('PowerShell'));

  const rawEx = TERMINAL_EXERCISES['ex-aib100-logs-perms'];
  const winEx = resolveExerciseForOs(rawEx, WINDOWS_PS_PROFILE);
  assert.equal(winEx.id, rawEx.id);
  assert.ok(winEx.title.en.toLowerCase().includes('powershell') || winEx.title.en.includes('Select-String'));
  assert.ok((winEx.quickCommands ?? []).some((c) => c.includes('Select-String')));

  const rawProj = PROJECTS[0];
  const winProj = resolveProjectForOs(rawProj, WINDOWS_PS_PROFILE);
  assert.equal(winProj.id, rawProj.id);
  assert.equal(winProj.milestones.length, rawProj.milestones.length);
  assert.deepEqual(
    winProj.milestones.map((m) => m.id),
    rawProj.milestones.map((m) => m.id)
  );
  assert.ok(winProj.title.en.toLowerCase().includes('windows') || winProj.title.en.toLowerCase().includes('powershell'));
});
