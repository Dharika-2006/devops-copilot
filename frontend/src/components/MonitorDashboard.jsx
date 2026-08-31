// ============================================
// MonitorDashboard.jsx — Phase 3
// Shows live monitor status, error rate,
// start/stop controls
// Connects to: GET /api/monitor/status
//              POST /api/monitor/start
//              POST /api/monitor/stop
//              POST /api/monitor/check
// ============================================

import { useState, useEffect, useRef } from 'react';
import {
    startMonitor, stopMonitor,
    getMonitorStatus, checkNow,
} from '../api/intentApi';

export default function MonitorDashboard() {
    const [status, setStatus] = useState({
        running: false,
        last_status: 'idle',
        last_error_rate: 0.0,
    });
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const pollRef = useRef(null);

    // Poll status every 5 seconds when running
    useEffect(() => {
        fetchStatus();
        pollRef.current = setInterval(fetchStatus, 5000);
        return () => clearInterval(pollRef.current);
    }, []);

    const fetchStatus = async () => {
        try {
            const s = await getMonitorStatus();
            setStatus(s);
            setHistory(prev => {
                const entry = {
                    time: new Date().toTimeString().slice(0, 8),
                    error_rate: s.last_error_rate?.toFixed(2) || '0.00',
                    status: s.last_status,
                };
                return [entry, ...prev].slice(0, 20);
            });
        } catch (e) {
            // backend not running — ignore silently
        }
    };

    const handleStart = async () => {
        setLoading(true);
        try { await startMonitor(); await fetchStatus(); }
        catch (e) { console.error(e); }
        setLoading(false);
    };

    const handleStop = async () => {
        setLoading(true);
        try { await stopMonitor(); await fetchStatus(); }
        catch (e) { console.error(e); }
        setLoading(false);
    };

    const handleCheckNow = async () => {
        setLoading(true);
        try { await checkNow(); await fetchStatus(); }
        catch (e) { console.error(e); }
        setLoading(false);
    };

    const isHealthy = status.last_status === 'healthy' || status.last_status === 'idle';
    const isRolledBack = status.last_status === 'rolled_back';
    const errorRate = parseFloat(status.last_error_rate || 0);

    const statusColor = isRolledBack ? 'var(--yellow)'
        : errorRate > 5 ? 'var(--red)'
            : 'var(--green)';

    return (
        <div style={styles.container}>

            {/* Header */}
            <div style={styles.header}>
                <div style={styles.headerLeft}>
                    <span style={styles.icon}>📡</span>
                    <span style={styles.title}>MONITOR AGENT</span>
                </div>
                <div style={styles.runningBadge}>
                    <span style={{
                        ...styles.dot,
                        background: status.running ? 'var(--green)' : 'var(--text-muted)',
                    }} />
                    <span style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '10px',
                        color: status.running ? 'var(--green)' : 'var(--text-muted)',
                    }}>
                        {status.running ? 'MONITORING' : 'STOPPED'}
                    </span>
                </div>
            </div>

            {/* Error rate meter */}
            <div style={styles.meterSection}>
                <div style={styles.meterLabel}>
                    <span style={styles.meterTitle}>ERROR RATE</span>
                    <span style={{ ...styles.meterValue, color: statusColor }}>
                        {errorRate.toFixed(2)}%
                    </span>
                </div>
                <div style={styles.meterBar}>
                    <div style={{
                        ...styles.meterFill,
                        width: `${Math.min(errorRate * 10, 100)}%`,
                        background: statusColor,
                    }} />
                    {/* Threshold marker at 5% */}
                    <div style={styles.thresholdMarker} title="Threshold: 5%" />
                </div>
                <div style={styles.thresholdLabel}>
                    Threshold: 5% · Polling every 15s
                </div>
            </div>

            {/* Status card */}
            <div style={{
                ...styles.statusCard,
                borderLeft: `3px solid ${statusColor}`,
                background: isRolledBack ? '#2a1a00' : errorRate > 5 ? '#1a0a0a' : '#1a3a2a',
            }}>
                <span style={{ fontSize: '16px' }}>
                    {isRolledBack ? '⚠️' : errorRate > 5 ? '🔴' : '✅'}
                </span>
                <div>
                    <div style={{ ...styles.statusLabel, color: statusColor }}>
                        {isRolledBack ? 'AUTO-ROLLBACK TRIGGERED'
                            : errorRate > 5 ? 'ERROR RATE BREACH'
                                : status.last_status === 'idle' ? 'AWAITING MONITOR START'
                                    : 'SYSTEM HEALTHY'}
                    </div>
                    <div style={styles.statusDesc}>
                        {isRolledBack
                            ? 'Demo app rolled back to healthy state via /fix endpoint'
                            : errorRate > 5
                                ? `Error rate ${errorRate.toFixed(2)}% exceeded 5% threshold`
                                : 'Error rate within acceptable limits'}
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div style={styles.controls}>
                <button
                    style={{
                        ...styles.btn,
                        background: status.running ? 'transparent' : 'var(--green)',
                        color: status.running ? 'var(--text-muted)' : '#0d1117',
                        border: status.running ? '1px solid var(--border)' : 'none',
                        opacity: loading ? 0.5 : 1,
                    }}
                    onClick={handleStart}
                    disabled={status.running || loading}
                >
                    ▶ START MONITOR
                </button>
                <button
                    style={{
                        ...styles.btn,
                        background: 'transparent',
                        color: status.running ? 'var(--red)' : 'var(--text-muted)',
                        border: `1px solid ${status.running ? 'var(--red)' : 'var(--border)'}`,
                        opacity: loading ? 0.5 : 1,
                    }}
                    onClick={handleStop}
                    disabled={!status.running || loading}
                >
                    ■ STOP
                </button>
                <button
                    style={{
                        ...styles.btn,
                        background: 'transparent',
                        color: 'var(--blue)',
                        border: '1px solid var(--blue)',
                        opacity: loading ? 0.5 : 1,
                    }}
                    onClick={handleCheckNow}
                    disabled={loading}
                >
                    ↻ CHECK NOW
                </button>
            </div>

            {/* History log */}
            <div style={styles.historySection}>
                <div style={styles.historyTitle}>METRIC HISTORY</div>
                <div style={styles.historyList}>
                    {history.length === 0 ? (
                        <div style={styles.historyEmpty}>No data yet — start monitor to begin polling</div>
                    ) : (
                        history.map((entry, idx) => (
                            <div key={idx} style={styles.historyRow}>
                                <span style={styles.historyTime}>{entry.time}</span>
                                <span style={{
                                    ...styles.historyRate,
                                    color: parseFloat(entry.error_rate) > 5 ? 'var(--red)' : 'var(--green)',
                                }}>
                                    {entry.error_rate}%
                                </span>
                                <span style={{
                                    ...styles.historyStatus,
                                    color: entry.status === 'rolled_back' ? 'var(--yellow)'
                                        : entry.status === 'healthy' ? 'var(--green)'
                                            : 'var(--text-muted)',
                                }}>
                                    {entry.status?.toUpperCase()}
                                </span>
                            </div>
                        ))
                    )}
                </div>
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
    headerLeft: { display: 'flex', alignItems: 'center', gap: '8px' },
    icon: { fontSize: '14px' },
    title: {
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        fontWeight: 600,
        color: 'var(--text-secondary)',
        letterSpacing: '0.08em',
    },
    runningBadge: { display: 'flex', alignItems: 'center', gap: '6px' },
    dot: {
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        display: 'inline-block',
        animation: 'pulse 2s ease infinite',
    },
    meterSection: { padding: '14px', borderBottom: '1px solid var(--border)' },
    meterLabel: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '8px',
    },
    meterTitle: {
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
        fontWeight: 600,
        color: 'var(--text-muted)',
        letterSpacing: '0.1em',
    },
    meterValue: {
        fontFamily: 'var(--font-mono)',
        fontSize: '20px',
        fontWeight: 700,
    },
    meterBar: {
        height: '8px',
        background: 'var(--border)',
        borderRadius: '2px',
        overflow: 'hidden',
        position: 'relative',
        marginBottom: '6px',
    },
    meterFill: {
        height: '100%',
        transition: 'width 0.5s ease, background 0.3s ease',
        borderRadius: '2px',
    },
    thresholdMarker: {
        position: 'absolute',
        left: '50%',
        top: 0,
        bottom: 0,
        width: '2px',
        background: 'var(--yellow)',
        opacity: 0.7,
    },
    thresholdLabel: {
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
        color: 'var(--text-muted)',
    },
    statusCard: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 14px',
        borderBottom: '1px solid var(--border)',
        margin: '0 14px 0',
        marginBottom: '0',
    },
    statusLabel: {
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        fontWeight: 700,
        letterSpacing: '0.08em',
        marginBottom: '3px',
    },
    statusDesc: {
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
        color: 'var(--text-muted)',
    },
    controls: {
        display: 'flex',
        gap: '8px',
        padding: '12px 14px',
        borderBottom: '1px solid var(--border)',
    },
    btn: {
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
        fontWeight: 700,
        padding: '6px 12px',
        cursor: 'pointer',
        letterSpacing: '0.08em',
        transition: 'opacity 0.15s',
    },
    historySection: { padding: '12px 14px' },
    historyTitle: {
        fontFamily: 'var(--font-mono)',
        fontSize: '9px',
        fontWeight: 600,
        color: 'var(--text-muted)',
        letterSpacing: '0.1em',
        marginBottom: '8px',
    },
    historyList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '3px',
        maxHeight: '150px',
        overflowY: 'auto',
    },
    historyEmpty: {
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        color: 'var(--text-muted)',
        padding: '8px 0',
    },
    historyRow: {
        display: 'flex',
        gap: '12px',
        alignItems: 'center',
        padding: '3px 0',
        borderBottom: '1px solid var(--border)',
    },
    historyTime: {
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
        color: 'var(--text-muted)',
        width: '70px',
        flexShrink: 0,
    },
    historyRate: {
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        fontWeight: 600,
        width: '60px',
        flexShrink: 0,
    },
    historyStatus: {
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
    },
};
