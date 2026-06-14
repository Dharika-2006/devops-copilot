// ============================================
// ExecutionResult.jsx — Phase 2
// Shows the final outcome after execution
// executed / rejected / failed
// ============================================

export default function ExecutionResult({ result }) {
  if (!result) return null;

  const outcome = result.outcome;
  const isExecuted = outcome === 'executed';
  const isRejected = outcome === 'rejected';

  const outcomeConfig = {
    executed: {
      icon: '✓',
      label: 'EXECUTED SUCCESSFULLY',
      color: 'var(--green)',
      bg: '#1a3a2a',
      border: 'var(--green-dim)',
      desc: 'Infrastructure changes applied successfully.',
    },
    rejected: {
      icon: '✕',
      label: 'EXECUTION REJECTED',
      color: 'var(--red)',
      bg: '#1a0a0a',
      border: 'var(--red)',
      desc: 'Safety agent rejected this operation.',
    },
    failed: {
      icon: '⚠',
      label: 'EXECUTION FAILED',
      color: 'var(--yellow)',
      bg: '#2a1a00',
      border: 'var(--yellow)',
      desc: 'An error occurred during execution.',
    },
  };

  const config = outcomeConfig[outcome] || outcomeConfig.failed;

  return (
    <div style={styles.container} className="fade-in">

      {/* Result banner */}
      <div style={{
        ...styles.banner,
        background: config.bg,
        borderLeft: `3px solid ${config.color}`,
      }}>
        <span style={{ ...styles.bannerIcon, color: config.color }}>
          {config.icon}
        </span>
        <div>
          <div style={{ ...styles.bannerLabel, color: config.color }}>
            {config.label}
          </div>
          <div style={styles.bannerDesc}>{config.desc}</div>
        </div>
      </div>

      {/* Details */}
      <div style={styles.details}>
        <DetailRow label="SESSION ID" value={result.session_id?.slice(0, 16) + '...'} />
        <DetailRow label="ACTION" value={result.intent?.action} />
        <DetailRow label="TARGET" value={`${result.intent?.target_type}/${result.intent?.target_name}`} />
        <DetailRow label="NAMESPACE" value={result.intent?.namespace} />
        <DetailRow label="OUTCOME" value={outcome?.toUpperCase()} valueColor={config.color} />
        {result.error && (
          <DetailRow label="ERROR" value={result.error} valueColor="var(--red)" />
        )}
      </div>

      {/* What happened summary */}
      <div style={styles.summary}>
        <div style={styles.summaryTitle}>EXECUTION TRACE</div>
        {[
          { step: 'Intent Agent', status: 'complete', detail: `Parsed as ${result.intent?.action}` },
          { step: 'Planner Agent', status: 'complete', detail: 'Manifest generated' },
          { step: 'Safety Agent', status: isRejected ? 'rejected' : 'complete', detail: isRejected ? 'Policy violation' : 'Approved' },
          { step: 'Executor Agent', status: isExecuted ? 'complete' : 'skipped', detail: isExecuted ? 'Changes applied' : 'Skipped' },
        ].map((item, idx) => (
          <div key={idx} style={styles.traceRow}>
            <span style={{
              ...styles.traceStatus,
              color: item.status === 'complete' ? 'var(--green)'
                : item.status === 'rejected' ? 'var(--red)'
                : 'var(--text-muted)',
            }}>
              {item.status === 'complete' ? '✓' : item.status === 'rejected' ? '✕' : '○'}
            </span>
            <span style={styles.traceStep}>{item.step}</span>
            <span style={styles.traceDetail}>{item.detail}</span>
          </div>
        ))}
      </div>

    </div>
  );
}

function DetailRow({ label, value, valueColor }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: valueColor || 'var(--text-secondary)' }}>{value || '—'}</span>
    </div>
  );
}

const styles = {
  container: {
    margin: '0 12px 12px',
    border: '1px solid var(--border)',
    background: 'var(--bg-card)',
    flexShrink: 0,
  },
  banner: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    padding: '14px 16px',
    borderBottom: '1px solid var(--border)',
  },
  bannerIcon: {
    fontFamily: 'var(--font-mono)',
    fontSize: '24px',
    fontWeight: 700,
    flexShrink: 0,
  },
  bannerLabel: {
    fontFamily: 'var(--font-mono)',
    fontSize: '13px',
    fontWeight: 700,
    letterSpacing: '0.08em',
    marginBottom: '4px',
  },
  bannerDesc: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    color: 'var(--text-muted)',
  },
  details: {
    padding: '14px 16px',
    borderBottom: '1px solid var(--border)',
  },
  summary: {
    padding: '14px 16px',
  },
  summaryTitle: {
    fontFamily: 'var(--font-mono)',
    fontSize: '9px',
    fontWeight: 600,
    color: 'var(--text-muted)',
    letterSpacing: '0.1em',
    marginBottom: '10px',
  },
  traceRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '6px 0',
    borderBottom: '1px solid var(--border)',
  },
  traceStatus: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    fontWeight: 700,
    width: '16px',
    flexShrink: 0,
  },
  traceStep: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    color: 'var(--text-secondary)',
    width: '140px',
    flexShrink: 0,
  },
  traceDetail: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    color: 'var(--text-muted)',
  },
};
