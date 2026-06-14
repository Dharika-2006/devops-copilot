export default function ErrorState({ error, onRetry }) {
  return (
    <div style={styles.container} className="fade-in">
      <div style={styles.card}>
        <div style={styles.header}>
          <span style={styles.errorIcon}>✕</span>
          <div>
            <div style={styles.errorTitle}>AGENT ERROR</div>
            <div style={styles.errorCode}>PARSE_EXCEPTION · {new Date().toISOString().slice(0, 19)}</div>
          </div>
        </div>
        <div style={styles.body}>
          <div style={styles.message}>{error || 'Could not parse command.'}</div>
          <div style={styles.suggestionBox}>
            <div style={styles.suggestionLabel}>SUGGESTED COMMANDS</div>
            {[
              'scale backend to 5 replicas',
              'deploy latest frontend',
              'rollback deployment/web-v2',
              'restart backend',
              'add redis service',
            ].map(cmd => (
              <div key={cmd} style={styles.example} onClick={() => onRetry(cmd)}>$ {cmd}</div>
            ))}
          </div>
        </div>
        <div style={styles.footer}>
          <button style={styles.retryBtn} onClick={() => onRetry('')}>↩ TRY AGAIN</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { flex: 1, padding: '16px', display: 'flex', flexDirection: 'column' },
  card: { border: '1px solid var(--red)', background: '#1a0a0a' },
  header: { display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', borderBottom: '1px solid #3a1010', background: '#200d0d' },
  errorIcon: { color: 'var(--red)', fontSize: '20px', flexShrink: 0 },
  errorTitle: { fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: 'var(--red)', letterSpacing: '0.08em' },
  errorCode: { fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' },
  body: { padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' },
  message: { fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 },
  suggestionBox: { background: 'var(--bg-card)', border: '1px solid var(--border)', padding: '12px 14px' },
  suggestionLabel: { fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: '8px' },
  example: { fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--green)', padding: '4px 0', cursor: 'pointer' },
  footer: { padding: '12px 16px', borderTop: '1px solid #3a1010' },
  retryBtn: { background: 'transparent', border: '1px solid var(--red)', color: 'var(--red)', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 600, padding: '8px 16px', cursor: 'pointer', letterSpacing: '0.08em' },
};
