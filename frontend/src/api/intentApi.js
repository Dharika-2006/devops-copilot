// ============================================
// intentApi.js — Phase 1 + Phase 2
// Phase 1: POST /api/commands (intent only)
// Phase 2: POST /api/pipeline (full pipeline)
// Set USE_MOCK = true if backend not running
// ============================================

const USE_MOCK = false;

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

// ── Mock responses ────────────────────────────────────

const getMockIntentResponse = (command) => {
  const lower = command.toLowerCase();
  if (lower.includes('scale')) {
    const match = lower.match(/(\d+)/);
    const replicas = match ? parseInt(match[1]) : 3;
    return { session_id: 'mock-' + Math.random().toString(36).substr(2, 6), status: 'intent_parsed', intent: { action: 'scale', target_type: 'deployment', target_name: lower.includes('frontend') ? 'frontend' : 'backend', namespace: 'default', parameters: { replicas }, risk_level: replicas > 10 ? 'high' : replicas > 5 ? 'medium' : 'low' }, error: null };
  }
  if (lower.includes('deploy')) {
    return { session_id: 'mock-' + Math.random().toString(36).substr(2, 6), status: 'intent_parsed', intent: { action: 'deploy', target_type: 'deployment', target_name: 'backend', namespace: 'default', parameters: { image: 'myapp/backend:latest' }, risk_level: 'medium' }, error: null };
  }
  if (lower.includes('rollback')) {
    return { session_id: 'mock-' + Math.random().toString(36).substr(2, 6), status: 'intent_parsed', intent: { action: 'rollback', target_type: 'deployment', target_name: 'backend', namespace: 'default', parameters: {}, risk_level: 'high' }, error: null };
  }
  if (lower.includes('restart')) {
    return { session_id: 'mock-' + Math.random().toString(36).substr(2, 6), status: 'intent_parsed', intent: { action: 'restart', target_type: 'deployment', target_name: 'backend', namespace: 'default', parameters: {}, risk_level: 'medium' }, error: null };
  }
  if (lower.includes('delete')) {
    return { session_id: 'mock-' + Math.random().toString(36).substr(2, 6), status: 'intent_parsed', intent: { action: 'delete', target_type: 'deployment', target_name: 'backend', namespace: 'default', parameters: {}, risk_level: 'high' }, error: null };
  }
  return { session_id: 'mock-' + Math.random().toString(36).substr(2, 6), status: 'intent_failed', intent: null, error: 'Could not parse command. Try rephrasing.' };
};

const getMockPipelineResponse = (command) => {
  const intent = getMockIntentResponse(command);
  if (intent.status === 'intent_failed') return { ...intent, outcome: 'rejected', plan: null, safety: { approved: false, violations: ['Could not parse intent'] } };

  const isHighRisk = intent.intent.risk_level === 'high';
  const replicas = intent.intent.parameters?.replicas || 3;

  return {
    session_id: intent.session_id,
    command,
    intent: intent.intent,
    plan: {
      manifest_yaml: `apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: ${intent.intent.target_name}\n  namespace: ${intent.intent.namespace}\nspec:\n  replicas: ${replicas}`,
      diffs: [{ field: 'spec.replicas', before: 'current', after: String(replicas) }],
      estimated_duration_seconds: 15,
    },
    safety: {
      approved: !isHighRisk,
      violations: isHighRisk ? ['High risk operation requires manual approval', 'Action: ' + intent.intent.action + ' is restricted'] : [],
    },
    outcome: isHighRisk ? 'rejected' : 'executed',
    error: null,
  };
};

export const getMockAuditLog = (action) => {
  const now = new Date();
  const fmt = (d) => d.toTimeString().substr(0, 8);
  const t = (offset) => fmt(new Date(now.getTime() + offset * 1000));
  return [
    { time: t(0), level: 'SYSTEM', msg: 'Request received' },
    { time: t(1), level: 'PARSER', msg: 'Syntax analysis: OK' },
    { time: t(1), level: 'POLICY', msg: 'Validation check...' },
    { time: t(2), level: 'POLICY', msg: `ALLOWED (${action?.toUpperCase() || 'LOW'}_RISK)` },
    { time: t(3), level: 'EXEC', msg: `Executing ${action || 'command'}...` },
    { time: t(4), level: 'EXEC', msg: 'Waiting for rollout...' },
    { time: t(10), level: 'SYSTEM', msg: 'Session completed' },
  ];
};

export const AGENT_STEPS = [
  { id: 'intent', label: 'Intent Agent', desc: 'Parsing natural language into structured spec.' },
  { id: 'planner', label: 'Planner Agent', desc: 'Generating Kubernetes manifest and diff.' },
  { id: 'safety', label: 'Safety Agent', desc: 'Running policy checks and risk assessment.' },
  { id: 'executor', label: 'Executor Agent', desc: 'Executing infrastructure changes safely.' },
];

// ── Phase 1: Intent only ──────────────────────────────
export async function parseIntent(command) {
  if (USE_MOCK) {
    await delay(1400 + Math.random() * 600);
    return getMockIntentResponse(command);
  }
  const res = await fetch('/api/commands', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command }),
  });
  if (!res.ok) throw new Error(`Server error ${res.status}`);
  return res.json();
}

// ── Phase 2: Full pipeline ────────────────────────────
export async function runPipeline(command) {
  if (USE_MOCK) {
    await delay(2000 + Math.random() * 1000);
    return getMockPipelineResponse(command);
  }
  const res = await fetch('/api/pipeline', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command }),
  });
  if (!res.ok) throw new Error(`Pipeline error ${res.status}`);
  return res.json();
}

// ── Health check ──────────────────────────────────────
export async function checkHealth() {
  try {
    const res = await fetch('/health');
    return await res.json();
  } catch {
    return { status: 'error', db: 'unreachable', redis: 'unreachable' };
  }
}

// ── Phase 3: Monitor Agent API ────────────────────────
export async function startMonitor() {
  const res = await fetch('/api/monitor/start', { method: 'POST' });
  if (!res.ok) throw new Error(`Monitor start error ${res.status}`);
  return res.json();
}

export async function stopMonitor() {
  const res = await fetch('/api/monitor/stop', { method: 'POST' });
  if (!res.ok) throw new Error(`Monitor stop error ${res.status}`);
  return res.json();
}

export async function getMonitorStatus() {
  const res = await fetch('/api/monitor/status');
  if (!res.ok) throw new Error(`Monitor status error ${res.status}`);
  return res.json();
}

export async function checkNow() {
  const res = await fetch('/api/monitor/check', { method: 'POST' });
  if (!res.ok) throw new Error(`Monitor check error ${res.status}`);
  return res.json();
}

// ── Phase 3: Demo App (Chaos Test) ───────────────────
export async function breakDemoApp() {
  const res = await fetch('/demo/break');
  if (!res.ok) throw new Error(`Break error ${res.status}`);
  return res.json();
}

export async function fixDemoApp() {
  const res = await fetch('/demo/fix');
  if (!res.ok) throw new Error(`Fix error ${res.status}`);
  return res.json();
}
