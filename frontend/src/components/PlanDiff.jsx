// ============================================
// PlanDiff.jsx — Phase 2
// Shows the Kubernetes manifest + what's changing
// before execution happens
// ============================================

export default function PlanDiff({ plan, onApprove, onReject }) {
  if (!plan) return null;

  return (
    <div style={styles.container} className="fade-in">

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <span style={styles.icon}>📋</span>
          <span style={styles.title}>EXECUTION PLAN</span>
        </div>
        <span style={styles.duration}>
          EST. DURATION: {plan.estimated_duration_seconds}s
        </span>
      </div>

      {/* Diff table — what's changing */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>CHANGES</div>
        <div style={styles.diffTable}>
          <div style={styles.diffHeader}>
            <span>FIELD</span>
            <span>BEFORE</span>
            <span>AFTER</span>
          </div>
          {plan.diffs?.map((diff, idx) => (
            <div key={idx} style={styles.diffRow}>
              <span style={styles.diffField}>{diff.field}</span>
              <span style={styles.diffBefore}>{diff.before}</span>
              <span style={styles.diffAfter}>→ {diff.after}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Generated YAML manifest */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>GENERATED MANIFEST</div>
        <pre style={styles.yaml}>{plan.manifest_yaml}</pre>
      </div>

      {/* Approve / Reject buttons */}
      <div style={styles.actions}>
        <button style={styles.rejectBtn} onClick={onReject}>
          ✕ REJECT
        </button>
        <button style={styles.approveBtn} onClick={onApprove}>
          ✓ APPROVE & EXECUTE
        </button>
      </div>

    </div>
  );
}

const styles = {
  container: {
    margin: '12px',
    border: '1px solid var(--border)',
    background: 'var(--bg-card)',
    flexShrink: 0,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 14px',
    borderBottom: '1px solid var(--border)',
    background: 'var(--bg-panel)',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  icon: { fontSize: '14px' },
  title: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    letterSpacing: '0.08em',
  },
  duration: {
    fontFamily: 'var(--font-mono)',
    fontSize: '10px',
    color: 'var(--text-muted)',
  },
  section: {
    padding: '12px 14px',
    borderBottom: '1px solid var(--border)',
  },
  sectionTitle: {
    fontFamily: 'var(--font-mono)',
    fontSize: '9px',
    fontWeight: 600,
    color: 'var(--text-muted)',
    letterSpacing: '0.1em',
    marginBottom: '10px',
  },
  diffTable: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  diffHeader: {
    display: 'grid',
    gridTemplateColumns: '1.5fr 1fr 1fr',
    padding: '6px 10px',
    background: 'var(--bg-panel)',
    fontFamily: 'var(--font-mono)',
    fontSize: '9px',
    fontWeight: 600,
    color: 'var(--text-muted)',
    letterSpacing: '0.08em',
  },
  diffRow: {
    display: 'grid',
    gridTemplateColumns: '1.5fr 1fr 1fr',
    padding: '8px 10px',
    background: 'var(--bg-main)',
    borderLeft: '2px solid var(--yellow)',
    marginTop: '2px',
    alignItems: 'center',
  },
  diffField: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    color: 'var(--text-primary)',
  },
  diffBefore: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    color: 'var(--red)',
    textDecoration: 'line-through',
    opacity: 0.7,
  },
  diffAfter: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    color: 'var(--green)',
    fontWeight: 600,
  },
  yaml: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    color: 'var(--blue)',
    background: 'var(--bg-main)',
    padding: '12px',
    overflowX: 'auto',
    lineHeight: 1.6,
    whiteSpace: 'pre',
  },
  actions: {
    display: 'flex',
    gap: '10px',
    padding: '12px 14px',
    justifyContent: 'flex-end',
  },
  rejectBtn: {
    background: 'transparent',
    border: '1px solid var(--red)',
    color: 'var(--red)',
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    fontWeight: 700,
    padding: '8px 20px',
    cursor: 'pointer',
    letterSpacing: '0.08em',
  },
  approveBtn: {
    background: 'var(--green)',
    border: 'none',
    color: '#0d1117',
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    fontWeight: 700,
    padding: '8px 20px',
    cursor: 'pointer',
    letterSpacing: '0.08em',
  },
};
