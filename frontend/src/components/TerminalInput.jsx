import { useState, useRef, useEffect } from 'react';

export default function TerminalInput({ onSubmit, isLoading, prefillValue }) {
  const [value, setValue] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (prefillValue !== undefined && prefillValue !== '') {
      setValue(prefillValue);
      inputRef.current?.focus();
    }
  }, [prefillValue]);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const handleSubmit = () => {
    if (!value.trim() || isLoading) return;
    onSubmit(value.trim());
    setValue('');
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.inputRow}>
        <span style={styles.prefix}>$</span>
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit(); if (e.key === 'Escape') setValue(''); }}
          placeholder="Type an infrastructure command... e.g. scale backend to 5 replicas"
          disabled={isLoading}
          style={{ ...styles.input, opacity: isLoading ? 0.5 : 1 }}
        />
        {isLoading ? (
          <div style={styles.loadingDots}>
            {[0, 0.2, 0.4].map((d, i) => (
              <span key={i} style={{ ...styles.dot, animationDelay: `${d}s` }} />
            ))}
          </div>
        ) : (
          <button style={{ ...styles.runBtn, opacity: value.trim() ? 1 : 0.4 }} onClick={handleSubmit} disabled={!value.trim()}>
            RUN
          </button>
        )}
      </div>
      <div style={styles.hint}>
        Press <kbd style={styles.kbd}>Enter</kbd> to run · <kbd style={styles.kbd}>Esc</kbd> to clear · ACTIVE_ENV: PROD_CLUSTER_01
      </div>
    </div>
  );
}

const styles = {
  wrapper: { borderTop: '1px solid var(--border)', background: 'var(--bg-input)', padding: '0 12px 6px', flexShrink: 0 },
  inputRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 0 6px' },
  prefix: { fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 700, color: 'var(--green)', flexShrink: 0, userSelect: 'none' },
  input: { flex: 1, background: 'transparent', border: 'none', outline: 'none', fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-primary)', caretColor: 'var(--green)' },
  runBtn: { background: 'var(--green)', border: 'none', color: '#0d1117', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, padding: '6px 16px', letterSpacing: '0.1em', flexShrink: 0, cursor: 'pointer' },
  loadingDots: { display: 'flex', gap: '4px', alignItems: 'center', padding: '0 8px' },
  dot: { width: '6px', height: '6px', borderRadius: '50%', background: 'var(--green)', display: 'inline-block', animation: 'pulse 1s ease infinite' },
  hint: { fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)', paddingBottom: '4px' },
  kbd: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '2px', padding: '1px 5px', fontSize: '9px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' },
};
