const RISK_STYLES = {
  low:    { bg: '#1a3a2a', text: '#3fb950', border: '#238636', label: 'LOW' },
  medium: { bg: '#3a2e10', text: '#d29922', border: '#9e6a03', label: 'MEDIUM' },
  high:   { bg: '#3a1010', text: '#f85149', border: '#b91c1c', label: 'HIGH' },
};

export default function IntentCard({ result }) {
  if (!result) {
    return (
      <div style={styles.emptyCard}>
        <div style={styles.emptyIcon}>⌘</div>
        <div style={styles.emptyText}>Awaiting your command...</div>
        <div style={styles.emptyHint}>Type an infrastructure command below and press Enter</div>
      </div>
    );
  }

  // Backend returns: { session_id, status, intent: { action, target_type, target_name, namespace, parameters, risk_level } }
  const intent = result.intent;
  const risk = RISK_STYLES[intent?.risk_level] || RISK_STYLES.low;

  return (
    <div style={styles.card} className="fade-in">
      <div style={styles.cardHeader}>
        <div style={styles.headerLeft}>
          <span style={styles.checkmark}>✓</span>
          <span style={styles.cardTitle}>INTENT PARSED</span>
        </div>
        <span style={styles.sessionId}>SESSION: {result.session_id?.slice(0, 8)}</span>
      </div>

      {/* Table header */}
      <div style={styles.tableHeader}>
        {['ACTION', 'TARGET', 'NAMESPACE', 'PARAMETERS', 'RISK LEVEL'].map(h => (
          <div key={h} style={styles.tableHeaderCell}>{h}</div>
        ))}
      </div>

      {/* Table row — data from real backend */}
      <div style={styles.tableRow}>
        <div style={styles.tableCell}>{intent?.action}</div>
        <div style={styles.tableCell}>{intent?.target_type}/{intent?.target_name}</div>
        <div style={styles.tableCell}>{intent?.namespace}</div>
        <div style={styles.tableCell}>{formatParams(intent?.parameters)}</div>
        <div style={styles.tableCell}>
          <span style={{ ...styles.riskBadge, background: risk.bg, color: risk.text, border: `1px solid ${risk.border}` }}>
            {risk.label}
          </span>
        </div>
      </div>

      {/* Raw command + status */}
      <div style={styles.bottomRow}>
        <div style={styles.codeBox}>
          <div style={styles.codeLabel}>RAW COMMAND</div>
          <div style={styles.codeValue}>"{result._rawCommand || intent?.action + ' ' + intent?.target_name}"</div>
        </div>
        <div style={styles.codeBox}>
          <div style={styles.codeLabel}>STATUS</div>
          <div style={{ ...styles.codeValue, color: 'var(--green)' }}>{result.status}</div>
        </div>
      </div>
    </div>
  );
}

function formatParams(params) {
  if (!params || Object.keys(params).length === 0) return '—';
  return Object.entries(params).map(([k, v]) => `${k}: ${v}`).join(', ');
}

const styles = {
  emptyCard: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '40px' },
  emptyIcon: { fontSize: '32px', opacity: 0.2, color: 'var(--text-secondary)' },
  emptyText: { fontFamily: 'var(--font-mono)', fontSize: '14px', color: 'var(--text-secondary)' },
  emptyHint: { fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' },
  card: { background: 'var(--bg-card)', border: '1px solid var(--border)', margin: '12px', flexShrink: 0 },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderBottom: '1px solid var(--border)' },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '8px' },
  checkmark: { color: 'var(--green)', fontSize: '14px' },
  cardTitle: { fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.08em' },
  sessionId: { fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)' },
  tableHeader: { display: 'grid', gridTemplateColumns: '1fr 1.5fr 1fr 1.5fr 0.8fr', padding: '8px 14px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel)' },
  tableHeaderCell: { fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.08em' },
  tableRow: { display: 'grid', gridTemplateColumns: '1fr 1.5fr 1fr 1.5fr 0.8fr', padding: '12px 14px', alignItems: 'center', borderBottom: '1px solid var(--border)' },
  tableCell: { fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-primary)' },
  riskBadge: { fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, padding: '3px 8px', letterSpacing: '0.08em', display: 'inline-block' },
  bottomRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', background: 'var(--border)' },
  codeBox: { background: 'var(--bg-card)', padding: '10px 14px' },
  codeLabel: { fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: '6px' },
  codeValue: { fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-primary)', whiteSpace: 'pre' },
};
