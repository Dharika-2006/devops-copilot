const STATUS_STYLES = {
  SUCCESS:      { bg: '#1a3a2a', text: '#3fb950', border: '#238636' },
  PENDING:      { bg: '#3a2e10', text: '#d29922', border: '#9e6a03' },
  ERROR:        { bg: '#3a1010', text: '#f85149', border: '#b91c1c' },
  IDLE:         { bg: '#1c2128', text: '#8b949e', border: '#30363d' },
};

const LOG_COLORS = { SYSTEM: '#58a6ff', PARSER: '#3fb950', POLICY: '#d29922', EXEC: '#bc8cff' };

export default function SessionPanel({ result, status, auditLog }) {
  const sessionStatus = status === 'success' ? 'SUCCESS' : status === 'error' ? 'ERROR' : status === 'loading' ? 'PENDING' : 'IDLE';
  const s = STATUS_STYLES[sessionStatus];

  return (
    <aside style={styles.sidebar}>
      <div style={styles.section}>
        <div style={styles.sectionTitle}>SESSION DETAILS</div>
        <Row label="SESSION_ID" value={result?.session_id?.slice(0, 8) || '——————'} valueColor="var(--blue)" />
        <div style={styles.detailRow}>
          <span style={styles.detailLabel}>STATUS</span>
          <span style={{ ...styles.statusBadge, background: s.bg, color: s.text, border: `1px solid ${s.border}` }}>{sessionStatus}</span>
        </div>
        <Row label="AGENT" value="Intent Agent" />
        <Row label="ACTION" value={result?.intent?.action || '—'} />
        <Row label="RISK" value={result?.intent?.risk_level || '—'} />
      </div>

      <div style={{ ...styles.section, flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={styles.sectionTitle}>AUDIT LOG</div>
        <div style={styles.logList}>
          {auditLog.map((entry, idx) => (
            <div key={idx} style={styles.logEntry}>
              <span style={styles.logTime}>{entry.time}</span>
              <span style={{ ...styles.logLevel, color: LOG_COLORS[entry.level] || 'var(--text-muted)' }}>[{entry.level}]</span>
              <span style={styles.logMsg}>{entry.msg}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.section}>
        <div style={styles.sectionTitle}>RESOURCE_LOAD</div>
        <Bar label="CPU USAGE" value={42} color="var(--green)" />
        <Bar label="MEMORY" value={68} color="var(--blue)" />
      </div>

      <div style={styles.envSection}>
        <div style={styles.sectionTitle}>ACTIVE ENVIRONMENT</div>
        <div style={styles.envBox}>PROD_CLUSTER_01</div>
      </div>
    </aside>
  );
}

function Row({ label, value, valueColor }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: valueColor || 'var(--text-secondary)' }}>{value}</span>
    </div>
  );
}

function Bar({ label, value, color }) {
  return (
    <div style={{ marginBottom: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)' }}>{label}</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-secondary)' }}>{value}%</span>
      </div>
      <div style={{ height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${value}%`, background: color, transition: 'width 0.5s ease' }} />
      </div>
    </div>
  );
}

const styles = {
  sidebar: { width: 'var(--sidebar-right-width)', background: 'var(--bg-panel)', borderLeft: '1px solid var(--border)', display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden' },
  section: { padding: '12px 14px', borderBottom: '1px solid var(--border)' },
  sectionTitle: { fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: '10px' },
  detailRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  detailLabel: { fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)' },
  statusBadge: { fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, padding: '2px 8px', letterSpacing: '0.06em' },
  logList: { flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '3px' },
  logEntry: { fontFamily: 'var(--font-mono)', fontSize: '10px', lineHeight: 1.6, display: 'flex', gap: '5px', flexWrap: 'wrap' },
  logTime: { color: 'var(--text-muted)', flexShrink: 0 },
  logLevel: { fontWeight: 600, flexShrink: 0 },
  logMsg: { color: 'var(--text-secondary)' },
  envSection: { padding: '10px 14px' },
  envBox: { fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 600, background: 'var(--bg-card)', border: '1px solid var(--border)', padding: '8px 10px', color: 'var(--text-secondary)' },
};
