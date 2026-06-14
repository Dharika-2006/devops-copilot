// ============================================
// SafetyCheck.jsx — Phase 2
// Shows safety agent result: approved or rejected
// Shows violations list if rejected
// ============================================

export default function SafetyCheck({ safety }) {
  if (!safety) return null;

  const approved = safety.approved;

  return (
    <div style={styles.container} className="fade-in">

      {/* Header */}
      <div style={{
        ...styles.header,
        borderLeft: `3px solid ${approved ? 'var(--green)' : 'var(--red)'}`,
      }}>
        <div style={styles.headerLeft}>
          <span style={{ fontSize: '16px' }}>
            {approved ? '🛡️' : '⚠️'}
          </span>
          <span style={styles.title}>SAFETY AGENT</span>
        </div>
        <span style={{
          ...styles.badge,
          background: approved ? '#1a3a2a' : '#3a1010',
          color: approved ? 'var(--green)' : 'var(--red)',
          border: `1px solid ${approved ? 'var(--green-dim)' : 'var(--red)'}`,
        }}>
          {approved ? '✓ APPROVED' : '✕ REJECTED'}
        </span>
      </div>

      {/* Body */}
      <div style={styles.body}>
        {approved ? (
          <div style={styles.approvedContent}>
            <div style={styles.approvedText}>
              All policy checks passed. Execution token signed.
            </div>
            <div style={styles.policyList}>
              {[
                'No dangerous operations detected',
                'Replica count within allowed limits',
                'Target namespace is not locked',
                'No production database modifications',
              ].map((policy, idx) => (
                <div key={idx} style={styles.policyItem}>
                  <span style={styles.policyCheck}>✓</span>
                  <span style={styles.policyText}>{policy}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={styles.rejectedContent}>
            <div style={styles.violationsTitle}>POLICY VIOLATIONS</div>
            {safety.violations?.map((violation, idx) => (
              <div key={idx} style={styles.violation}>
                <span style={styles.violationIcon}>✕</span>
                <span style={styles.violationText}>{violation}</span>
              </div>
            ))}
            {(!safety.violations || safety.violations.length === 0) && (
              <div style={styles.violation}>
                <span style={styles.violationIcon}>✕</span>
                <span style={styles.violationText}>Action rejected by safety policy</span>
              </div>
            )}
          </div>
        )}
      </div>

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
  title: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    letterSpacing: '0.08em',
  },
  badge: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    fontWeight: 700,
    padding: '4px 12px',
    letterSpacing: '0.08em',
  },
  body: {
    padding: '14px',
  },
  approvedContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  approvedText: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    color: 'var(--text-secondary)',
  },
  policyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  policyItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  policyCheck: {
    color: 'var(--green)',
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    flexShrink: 0,
  },
  policyText: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    color: 'var(--text-muted)',
  },
  rejectedContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  violationsTitle: {
    fontFamily: 'var(--font-mono)',
    fontSize: '9px',
    fontWeight: 600,
    color: 'var(--text-muted)',
    letterSpacing: '0.1em',
    marginBottom: '4px',
  },
  violation: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    padding: '8px 10px',
    background: '#1a0a0a',
    border: '1px solid #3a1010',
  },
  violationIcon: {
    color: 'var(--red)',
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    flexShrink: 0,
  },
  violationText: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    color: 'var(--text-secondary)',
    lineHeight: 1.5,
  },
};
