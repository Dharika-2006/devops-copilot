import { useState, useEffect } from 'react';
import { checkHealth } from '../api/intentApi';

export default function Header() {
  const [time, setTime] = useState(new Date());
  const [health, setHealth] = useState({ status: 'checking' });

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    checkHealth().then(setHealth);
    const h = setInterval(() => checkHealth().then(setHealth), 30000);
    return () => clearInterval(h);
  }, []);

  const isOnline = health.status === 'ok';

  return (
    <header style={styles.header}>
      <div style={styles.left}>
        <span style={styles.logo}>DevOps Copilot</span>
        <span style={styles.version}>v1.0</span>
      </div>
      <div style={styles.center}>
        <span style={{ ...styles.dot, background: isOnline ? 'var(--green)' : 'var(--red)' }} />
        <span style={{ ...styles.agentLabel, color: isOnline ? 'var(--green)' : 'var(--red)' }}>
          {isOnline ? 'AGENT_ONLINE' : 'AGENT_OFFLINE'}
        </span>
      </div>
      <div style={styles.right}>
        <span style={styles.timeLabel}>{time.toTimeString().slice(0, 8)}</span>
        <div style={styles.avatar}>D</div>
      </div>
    </header>
  );
}

const styles = {
  header: { height: 'var(--header-height)', background: 'var(--bg-panel)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', flexShrink: 0, zIndex: 100 },
  left: { display: 'flex', alignItems: 'center', gap: '10px' },
  logo: { fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '14px', color: 'var(--green)', letterSpacing: '0.05em' },
  version: { fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', border: '1px solid var(--border)', padding: '1px 6px' },
  center: { display: 'flex', alignItems: 'center', gap: '8px' },
  dot: { width: '8px', height: '8px', borderRadius: '50%', animation: 'pulse 2s ease infinite', display: 'inline-block' },
  agentLabel: { fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 600, letterSpacing: '0.08em' },
  right: { display: 'flex', alignItems: 'center', gap: '12px' },
  timeLabel: { fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' },
  avatar: { width: '28px', height: '28px', borderRadius: '50%', background: 'var(--green-dim)', border: '1px solid var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700, color: 'var(--green)', cursor: 'pointer' },
};
