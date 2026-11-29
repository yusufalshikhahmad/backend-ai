import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AIB100_SKILL_DOMAINS, evaluateSkillKnowledgeGraph } from './skillGraphEngine';
import { createDefaultLearnerState } from '../state/learnerStore';
import { QUIZ_QUESTIONS } from '../data/lessonsAndProjects';

describe('Skill Knowledge Graph engine', () => {
  it('returns all 6 AIB-100 skill domains as untested for a fresh learner', () => {
    const fresh = createDefaultLearnerState(true);
    const nodes = evaluateSkillKnowledgeGraph(fresh, QUIZ_QUESTIONS);
    assert.equal(nodes.length, AIB100_SKILL_DOMAINS.length);
    assert.equal(nodes.length, 6);
    assert.ok(nodes.every((n) => n.status === 'untested' && n.masteryPct === 0));
  });

  it('distinguishes hint-assisted vs needs-review states accurately', () => {
    const now = 1_700_000_000_000;
    const learner = createDefaultLearnerState(true);
    learner.attempts['q-aib100-relative-absolute'] = {
      questionId: 'q-aib100-relative-absolute',
      correctness: 'correct',
      assessmentMode: 'objective',
      hintCount: 1,
      timestamp: now,
      nextReviewAt: now + 86_400_000,
      intervalDays: 1,
      isDemo: false,
    };
    learner.attempts['q-aib100-env-hygiene'] = {
      questionId: 'q-aib100-env-hygiene',
      correctness: 'incorrect',
      assessmentMode: 'objective',
      hintCount: 0,
      timestamp: now,
      nextReviewAt: now,
      intervalDays: 0,
      isDemo: false,
    };

    const nodes = evaluateSkillKnowledgeGraph(learner, QUIZ_QUESTIONS, now);
    const fsNode = nodes.find((n) => n.domain.id === 'os.filesystem_paths');
    const secNode = nodes.find((n) => n.domain.id === 'secrets.env_hygiene');
    assert.equal(fsNode?.status, 'hint_assisted');
    assert.equal(secNode?.status, 'needs_review');
  });

  it('lifts skill graph to mastered_independent when learner passes AIB-100 diagnostic', () => {
    const learner = createDefaultLearnerState(true);
    learner.diagnosticResults = {
      'AIB-100': {
        courseCode: 'AIB-100',
        score: 6,
        total: 6,
        passed: true,
        completedAt: Date.now(),
      },
    };
    const nodes = evaluateSkillKnowledgeGraph(learner, QUIZ_QUESTIONS);
    assert.ok(nodes.every((n) => n.status === 'mastered_independent' && n.masteryPct >= 85));
  });
});
