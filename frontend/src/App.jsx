// ============================================
// App.jsx — Phase 1 + Phase 2 + Phase 3
// Phase 3 adds: Monitor tab with live metrics,
// chaos panel, and auto-rollback alerts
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
import MonitorDashboard from './components/MonitorDashboard';
import ChaosPanel from './components/ChaosPanel';
import RollbackAlert from './components/RollbackAlert';

export default function App() {
  const {
    status, currentResult, pipelineResult,
    currentCommand, error, history, auditLog,
    activeStep, runCommand, approvePlan, rejectPlan, reset,
  } = useCommandSession();

  const [prefillValue, setPrefillValue] = useState(undefined);
  const [activeTab, setActiveTab] = useState('commands'); // 'commands' | 'monitor'
  const [monitorStatus, setMonitorStatus] = useState(null);
  const [showRollbackAlert, setShowRollbackAlert] = useState(false);

  const handleHistorySelect = (command) => {
    setPrefillValue(command);
    setActiveTab('commands');
    setTimeout(() => setPrefillValue(undefined), 100);
  };

  const handleRetry = (command) => {
    reset();
    if (command) {
      setPrefillValue(command);
      setTimeout(() => setPrefillValue(undefined), 100);
    }
  };

  const handleMonitorStatusUpdate = (s) => {
    setMonitorStatus(s);
    if (s?.last_status === 'rolled_back') {
      setShowRollbackAlert(true);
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

          {/* Tab bar */}
          <div style={styles.tabBar}>
            <button
              style={{ ...styles.tab, ...(activeTab === 'commands' ? styles.tabActive : {}) }}
              onClick={() => setActiveTab('commands')}
            >
              ⌨ COMMANDS
            </button>
            <button
              style={{ ...styles.tab, ...(activeTab === 'monitor' ? styles.tabActive : {}) }}
              onClick={() => setActiveTab('monitor')}
            >
              📡 MONITOR
              {monitorStatus?.last_status === 'rolled_back' && (
                <span style={styles.alertDot} />
              )}
            </button>
          </div>

          {/* Commands Tab */}
          {activeTab === 'commands' && (
            <>
              <div style={styles.content}>

                {/* Rollback alert — shows on top if triggered */}
                {showRollbackAlert && (
                  <RollbackAlert
                    monitorStatus={monitorStatus}
                    onDismiss={() => setShowRollbackAlert(false)}
                  />
                )}

                {isLoading && (
                  <LoadingState
                    command={currentCommand}
                    activeStep={activeStep}
                    label={status === STATUS.EXECUTING ? 'Executing pipeline...' : 'Analyzing command...'}
                  />
                )}

                {status === STATUS.ERROR && (
                  <ErrorState error={error} onRetry={handleRetry} />
                )}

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

                {(status === STATUS.SUCCESS || status === STATUS.REJECTED) && pipelineResult && (
                  <>
                    <IntentCard result={{
                      session_id: pipelineResult.session_id,
                      status: pipelineResult.outcome,
                      intent: pipelineResult.intent,
                      _rawCommand: currentCommand,
                    }} />
                    <SafetyCheck safety={pipelineResult.safety} />
                    <ExecutionResult result={pipelineResult} />
                  </>
                )}

                {status === STATUS.IDLE && !showRollbackAlert && (
                  <IntentCard result={null} />
                )}

              </div>

              <TerminalInput
                onSubmit={runCommand}
                isLoading={isLoading}
                prefillValue={prefillValue}
              />
            </>
          )}

          {/* Monitor Tab — Phase 3 */}
          {activeTab === 'monitor' && (
            <div style={styles.monitorContent}>
              <MonitorDashboard onStatusUpdate={handleMonitorStatusUpdate} />
              <ChaosPanel />
            </div>
          )}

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
  tabBar: {
    display: 'flex',
    borderBottom: '1px solid var(--border)',
    background: 'var(--bg-panel)',
    flexShrink: 0,
  },
  tab: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    fontWeight: 600,
    letterSpacing: '0.08em',
    padding: '10px 20px',
    background: 'transparent',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    borderBottom: '2px solid transparent',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  tabActive: {
    color: 'var(--green)',
    borderBottom: '2px solid var(--green)',
  },
  alertDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: 'var(--yellow)',
    display: 'inline-block',
    animation: 'pulse 1s ease infinite',
  },
  content: { flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' },
  monitorContent: { flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' },
};
