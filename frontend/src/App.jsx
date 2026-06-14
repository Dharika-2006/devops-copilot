// ============================================
// App.jsx — Phase 1 + Phase 2
// Full pipeline flow:
// Command → Intent → Plan Review → Safety → Execute → Result
// ============================================

import { useState } from 'react';
import { useCommandSession, STATUS } from './hooks/useCommandSession';
import Header from './components/Header';
import CommandHistory from './components/CommandHistory';
import IntentCard from './components/IntentCard';
import PlanDiff from './components/PlanDiff';
import SafetyCheck from './components/SafetyCheck';
import ExecutionResult from './components/ExecutionResult';
import LoadingState from './components/LoadingState';
import ErrorState from './components/ErrorState';
import TerminalInput from './components/TerminalInput';
import SessionPanel from './components/SessionPanel';

export default function App() {
  const {
    status, currentResult, pipelineResult,
    currentCommand, error, history, auditLog,
    activeStep, runCommand, approvePlan, rejectPlan, reset,
  } = useCommandSession();

  const [prefillValue, setPrefillValue] = useState(undefined);

  const handleHistorySelect = (command) => {
    setPrefillValue(command);
    setTimeout(() => setPrefillValue(undefined), 100);
  };

  const handleRetry = (command) => {
    reset();
    if (command) {
      setPrefillValue(command);
      setTimeout(() => setPrefillValue(undefined), 100);
    }
  };

  const isLoading = status === STATUS.LOADING || status === STATUS.EXECUTING;

  return (
    <div style={styles.root}>
      <Header />
      <div style={styles.body}>

        {/* LEFT: Command History */}
        <CommandHistory history={history} onSelect={handleHistorySelect} />

        {/* CENTER: Main content */}
        <main style={styles.main}>
          <div style={styles.content}>

            {/* Loading / Executing */}
            {isLoading && (
              <LoadingState
                command={currentCommand}
                activeStep={activeStep}
                label={status === STATUS.EXECUTING ? 'Executing pipeline...' : 'Analyzing command...'}
              />
            )}

            {/* Error */}
            {status === STATUS.ERROR && (
              <ErrorState error={error} onRetry={handleRetry} />
            )}

            {/* Phase 1 result — intent parsed, show plan for review */}
            {status === STATUS.INTENT_DONE && currentResult && (
              <>
                <IntentCard result={currentResult} />
                <PlanDiff
                  plan={getMockPlan(currentResult)}
                  onApprove={approvePlan}
                  onReject={rejectPlan}
                />
              </>
            )}

            {/* Phase 2 result — pipeline complete */}
            {(status === STATUS.SUCCESS || status === STATUS.REJECTED) && pipelineResult && (
              <>
                <IntentCard result={{ session_id: pipelineResult.session_id, status: pipelineResult.outcome, intent: pipelineResult.intent, _rawCommand: currentCommand }} />
                <SafetyCheck safety={pipelineResult.safety} />
                <ExecutionResult result={pipelineResult} />
              </>
            )}

            {/* Idle — no command yet */}
            {status === STATUS.IDLE && <IntentCard result={null} />}

          </div>

          {/* Terminal input — always at bottom */}
          <TerminalInput
            onSubmit={runCommand}
            isLoading={isLoading}
            prefillValue={prefillValue}
          />
        </main>

        {/* RIGHT: Session details */}
        <SessionPanel
          result={pipelineResult || currentResult}
          status={status}
          auditLog={auditLog}
        />

      </div>
    </div>
  );
}

// Generate a mock plan from intent result for plan review screen
// This will be replaced by real plan from /api/pipeline
function getMockPlan(intentResult) {
  const intent = intentResult?.intent;
  if (!intent) return null;
  const replicas = intent.parameters?.replicas || 3;
  const image = intent.parameters?.image || 'nginx:latest';

  return {
    manifest_yaml: intent.action === 'scale'
      ? `apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: ${intent.target_name}\n  namespace: ${intent.namespace}\nspec:\n  replicas: ${replicas}`
      : `apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: ${intent.target_name}\n  namespace: ${intent.namespace}\nspec:\n  template:\n    spec:\n      containers:\n      - name: ${intent.target_name}\n        image: ${image}`,
    diffs: intent.action === 'scale'
      ? [{ field: 'spec.replicas', before: 'current', after: String(replicas) }]
      : [{ field: 'container.image', before: 'current', after: image }],
    estimated_duration_seconds: intent.action === 'scale' ? 15 : 60,
  };
}

const styles = {
  root: { display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', background: 'var(--bg-main)', overflow: 'hidden' },
  body: { display: 'flex', flex: 1, overflow: 'hidden' },
  main: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRight: '1px solid var(--border)' },
  content: { flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' },
};
