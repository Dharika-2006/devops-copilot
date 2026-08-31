// ============================================
// ChaosPanel.jsx — Phase 3
// Break/Fix the demo app for chaos testing
// Connects to: GET /demo/break
//              GET /demo/fix
//              GET /demo/status
// ============================================

import { useState } from 'react';
import { breakDemoApp, fixDemoApp } from '../api/intentApi';

export default function ChaosPanel() {
    const [appState, setAppState] = useState('unknown'); // unknown, broken, healthy
    const [loading, setLoading] = useState(false);
    const [lastAction, setLastAction] = useState(null);

    const handleBreak = async () => {
        setLoading(true);
        try {
            await breakDemoApp();
            setAppState('broken');
            setLastAction({ type: 'break', time: new Date().toTimeString().slice(0, 8) });
        } catch (e) {
            setLastAction({ type: 'error', msg: e.message, time: new Date().toTimeString().slice(0, 8) });
        }
        setLoading(false);
    };

    const handleFix = async () => {
        setLoading(true);
        try {
            await fixDemoApp();
            setAppState('healthy');
            setLastAction({ type: 'fix', time: new Date().toTimeString().slice(0, 8) });
        } catch (e) {
            setLastAction({ type: 'error', msg: e.message, time: new Date().toTimeString().slice(0, 8) });
        }
        setLoading(false);
    };

    const stateColor = appState === 'broken' ? 'var(--red)'
        : appState === 'healthy' ? 'var(--green)'
            : 'var(--text-muted)';

    const stateLabel = appState === 'broken' ? '🔴 BROKEN — Errors spiking'
        : appState === 'healthy' ? '🟢 HEALTHY — Normal operation'
            : '⚪ UNKNOWN — Not tested yet';

    return (
        <div style={styles.container}>

            {/* Header */}
            <div style={styles.header}>
                <div style={styles.headerLeft}>
                    <span style={styles.icon}>⚡</span>
                    <span style={styles.title}>CHAOS TEST PANEL</span>
                </div>
                <span style={styles.subtitle}>demo-app · localhost:8080</span>
            </div>

            {/* Explanation */}
            <div style={styles.explainer}>
                <div style={styles.explainerText}>
                    Simulate a production incident by breaking the demo app.
                    The Monitor Agent will detect the error spike and auto-rollback.
                </div>
            </div>

            {/* Demo app status */}
            <div style={{
                ...styles.appStatus,
                borderLeft: `3px solid ${stateColor}`,
            }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: stateColor }}>
                    {stateLabel}
                </span>
            </div>

            {/* How it works */}
            <div style={styles.flowSection}>
                <div style={styles.flowTitle}>CHAOS TEST FLOW</div>
                <div style={styles.flowSteps}>
                    {[
                        { step: '1', label: 'Click BREAK APP', desc: 'Forces demo-app to return 500 errors' },
                        { step: '2', label: 'Monitor detects spike', desc: 'Error rate crosses 5% threshold' },
                        { step: '3', label: 'Auto-rollback fires', desc: 'Monitor Agent calls /fix automatically' },
                        { step: '4', label: 'System restored', desc: 'Error rate drops back to 0%' },
                    ].map((item) => (
                        <div key={item.step} style={styles.flowRow}>
                            <span style={styles.flowStep}>{item.step}</span>
                            <div>
                                <div style={styles.flowLabel}>{item.label}</div>
                                <div style={styles.flowDesc}>{item.desc}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Action buttons */}
            <div style={styles.actions}>
                <button
                    style={{
                        ...styles.breakBtn,
                        opacity: loading || appState === 'broken' ? 0.5 : 1,
                        cursor: loading || appState === 'broken' ? 'not-allowed' : 'pointer',
                    }}
                    onClick={handleBreak}
                    disabled={loading || appState === 'broken'}
                >
                    💥 BREAK APP
                </button>
                <button
                    style={{
                        ...styles.fixBtn,
                        opacity: loading || appState === 'healthy' ? 0.5 : 1,
                        cursor: loading || appState === 'healthy' ? 'not-allowed' : 'pointer',
                    }}
                    onClick={handleFix}
                    disabled={loading || appState === 'healthy'}
                >
                    🔧 FIX APP
                </button>
            </div>

            {/* Last action log */}
            {lastAction && (
                <div style={styles.lastAction}>
                    <span style={styles.lastActionTime}>{lastAction.time}</span>
                    <span style={{
                        ...styles.lastActionMsg,
                        color: lastAction.type === 'error' ? 'var(--red)'
                            : lastAction.type === 'break' ? 'var(--yellow)'
                                : 'var(--green)',
                    }}>
                        {lastAction.type === 'break' ? '💥 App broken — errors now spiking'
                            : lastAction.type === 'fix' ? '✓ App fixed — errors resolved'
                                : `✕ Error: ${lastAction.msg}`}
                    </span>
                </div>
            )}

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
    headerLeft: { display: 'flex', alignItems: 'center', gap: '8px' },
    icon: { fontSize: '14px' },
    title: {
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        fontWeight: 600,
        color: 'var(--text-secondary)',
        letterSpacing: '0.08em',
    },
    subtitle: {
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
        color: 'var(--text-muted)',
    },
    explainer: {
        padding: '12px 14px',
        borderBottom: '1px solid var(--border)',
    },
    explainerText: {
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        color: 'var(--text-secondary)',
        lineHeight: 1.6,
    },
    appStatus: {
        padding: '10px 14px',
        borderBottom: '1px solid var(--border)',
        margin: '0',
    },
    flowSection: {
        padding: '12px 14px',
        borderBottom: '1px solid var(--border)',
    },
    flowTitle: {
        fontFamily: 'var(--font-mono)',
        fontSize: '9px',
        fontWeight: 600,
        color: 'var(--text-muted)',
        letterSpacing: '0.1em',
        marginBottom: '10px',
    },
    flowSteps: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
    },
    flowRow: {
        display: 'flex',
        alignItems: 'flex-start',
        gap: '10px',
    },
    flowStep: {
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
        fontWeight: 700,
        color: 'var(--blue)',
        width: '16px',
        flexShrink: 0,
        marginTop: '1px',
    },
    flowLabel: {
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        color: 'var(--text-primary)',
        marginBottom: '2px',
    },
    flowDesc: {
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
        color: 'var(--text-muted)',
    },
    actions: {
        display: 'flex',
        gap: '10px',
        padding: '12px 14px',
        borderBottom: '1px solid var(--border)',
    },
    breakBtn: {
        flex: 1,
        background: '#3a1010',
        border: '1px solid var(--red)',
        color: 'var(--red)',
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        fontWeight: 700,
        padding: '10px',
        letterSpacing: '0.08em',
        transition: 'opacity 0.15s',
    },
    fixBtn: {
        flex: 1,
        background: '#1a3a2a',
        border: '1px solid var(--green)',
        color: 'var(--green)',
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        fontWeight: 700,
        padding: '10px',
        letterSpacing: '0.08em',
        transition: 'opacity 0.15s',
    },
    lastAction: {
        display: 'flex',
        gap: '10px',
        alignItems: 'center',
        padding: '8px 14px',
    },
    lastActionTime: {
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
        color: 'var(--text-muted)',
        flexShrink: 0,
    },
    lastActionMsg: {
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
    },
};
