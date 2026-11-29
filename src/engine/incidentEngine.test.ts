import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  RAG_API_503_INCIDENT,
  createIncidentFs,
  runIncidentCommand,
  validatePostmortemText,
} from './incidentEngine';

describe('Production Incident Triage engine (02:14 UTC RAG 503)', () => {
  it('solves the 503 incident cleanly in Linux Bash mode', () => {
    let fs = createIncidentFs(RAG_API_503_INCIDENT);
    assert.equal(RAG_API_503_INCIDENT.evaluateFix(fs).fixed, false);

    fs = runIncidentCommand(fs, 'grep ERROR logs/api.log', 'bash').nextState;
    fs = runIncidentCommand(fs, 'echo "OLLAMA_BASE_URL=http://localhost:11434" >> .env', 'bash').nextState;
    fs = runIncidentCommand(fs, 'chmod 600 .env', 'bash').nextState;

    const evalRes = RAG_API_503_INCIDENT.evaluateFix(fs);
    assert.equal(evalRes.fixed, true);
    assert.ok(evalRes.checks.every((c) => c.passed));
  });

  it('solves the exact same 503 incident cleanly in Windows PowerShell 7 mode', () => {
    let fs = createIncidentFs(RAG_API_503_INCIDENT);

    fs = runIncidentCommand(fs, 'Select-String ERROR logs\\api.log', 'powershell').nextState;
    fs = runIncidentCommand(fs, 'Add-Content .env "OLLAMA_BASE_URL=http://localhost:11434"', 'powershell').nextState;
    fs = runIncidentCommand(fs, 'icacls .env /inheritance:r', 'powershell').nextState;

    const evalRes = RAG_API_503_INCIDENT.evaluateFix(fs);
    assert.equal(evalRes.fixed, true);
    assert.ok(evalRes.checks.every((c) => c.passed));
  });

  it('validates postmortem length requirement', () => {
    assert.equal(validatePostmortemText('too short').valid, false);
    assert.equal(
      validatePostmortemText('Root cause: missing OLLAMA_BASE_URL in .env. Fix: appended key and locked chmod 600.').valid,
      true
    );
  });
});
