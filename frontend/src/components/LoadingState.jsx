import { AGENT_STEPS } from '../api/intentApi';

export default function LoadingState({ activeStep }) {
  return (
    <div style={styles.container} className="fade-in">
      <div style={styles.analyzingRow}>
        <span style={styles.prompt}>&gt; </span>
        <span style={styles.analyzingText}>Analyzing command...</span>
        <span style={styles.cursor}>█</span>
      </div>
      <div style={styles.progressBar}>
        <div style={{ ...styles.progressFill, width: `${((activeStep + 1) / AGENT_STEPS.length) * 100}%` }} />
      </div>
      <div style={styles.steps}>
        {AGENT_STEPS.map((step, idx) => {
          const isDone = idx < activeStep;
          const isActive = idx === activeStep;
          const isPending = idx > activeStep;
          return (
            <div key={step.id} style={styles.stepRow}>
              <div style={styles.stepLeft}>
                <div style={{ ...styles.stepDot, background: isActive ? 'var(--green)' : isDone ? 'var(--green-dim)' : 'transparent', border: isDone ? '2px solid var(--green-dim)' : isActive ? '2px solid var(--green)' : '2px solid var(--text-muted)' }}>
                  {isDone && '✓'}
                </div>
                {idx < AGENT_STEPS.length - 1 && <div style={{ ...styles.connector, background: isDone ? 'var(--green-dim)' : 'var(--border)' }} />}
              </div>
              <div style={styles.stepContent}>
                <div style={{ ...styles.stepLabel, color: isActive ? 'var(--green)' : isDone ? 'var(--text-secondary)' : 'var(--text-muted)' }}>
                  {step.label}
                  <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>
                    {isActive ? ' — Parsing...' : isDone ? ' — Complete' : ' — Waiting'}
                  </span>
                </div>
                <div style={styles.stepDesc}>{step.desc}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  container: { flex: 1, padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' },
  analyzingRow: { display: 'flex', alignItems: 'center', gap: '2px' },
  prompt: { fontFamily: 'var(--font-mono)', fontSize: '16px', color: 'var(--text-muted)' },
  analyzingText: { fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 600, color: 'var(--green)' },
  cursor: { fontFamily: 'var(--font-mono)', fontSize: '18px', color: 'var(--green)', animation: 'blink 1s step-end infinite', marginLeft: '2px' },
  progressBar: { height: '2px', background: 'var(--border)', borderRadius: '1px', overflow: 'hidden' },
  progressFill: { height: '100%', background: 'var(--green)', transition: 'width 0.4s ease' },
  steps: { display: 'flex', flexDirection: 'column', marginTop: '8px' },
  stepRow: { display: 'flex', gap: '14px', minHeight: '60px' },
  stepLeft: { display: 'flex', flexDirection: 'column', alignItems: 'center', width: '20px', flexShrink: 0 },
  stepDot: { width: '20px', height: '20px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#fff', fontSize: '10px', transition: 'all 0.3s ease' },
  connector: { width: '2px', flex: 1, margin: '4px 0', transition: 'background 0.3s ease' },
  stepContent: { paddingBottom: '16px', paddingTop: '1px' },
  stepLabel: { fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 600, marginBottom: '4px', transition: 'color 0.3s ease' },
  stepDesc: { fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', lineHeight: 1.5 },
};
