// ============================================
// RollbackAlert.jsx — Phase 3
// Shows when auto-rollback has fired
// Appears when monitor_status.last_status === 'rolled_back'
// ============================================

export default function RollbackAlert({ monitorStatus, onDismiss }) {
    if (!monitorStatus || monitorStatus.last_status !== 'rolled_back') return null;

    return (
        <div style={styles.container} className="fade-in">

            {/* Alert banner */}
            <div style={styles.banner}>
                <span style={styles.bannerIcon}>⚠️</span>
                <div style={styles.bannerContent}>
                    <div style={styles.bannerTitle}>AUTO-ROLLBACK TRIGGERED</div>
                    <div style={styles.bannerDesc}>
                        Error rate exceeded 5% threshold. Monitor Agent automatically
                        rolled back the demo app to a healthy state.
                    </div>
                </div>
                <button style={styles.dismissBtn} onClick={onDismiss}>✕</button>
            </div>

            {/* Details */}
            <div style={styles.details}>
                <div style={styles.detailsGrid}>
                    <DetailItem label="TRIGGER" value="Error rate breach" />
                    <DetailItem label="ERROR RATE" value={`${monitorStatus.last_error_rate?.toFixed(2) || '?'}%`} valueColor="var(--red)" />
                    <DetailItem label="THRESHOLD" value="5.00%" />
                    <DetailItem label="ACTION" value="rollback_demo_app()" valueColor="var(--yellow)" />
                    <DetailItem label="TARGET" value="demo-app /fix endpoint" />
                    <DetailItem label="OUTCOME" value="RESTORED" valueColor="var(--green)" />
                </div>
            </div>

            {/* Timeline */}
            <div style={styles.timeline}>
                <div style={styles.timelineTitle}>ROLLBACK TIMELINE</div>
                {[
                    { icon: '📡', label: 'Monitor Agent polled Prometheus', color: 'var(--blue)' },
                    { icon: '🔴', label: 'Error rate breach detected (>5%)', color: 'var(--red)' },
                    { icon: '⚡', label: 'Auto-rollback initiated', color: 'var(--yellow)' },
                    { icon: '🔧', label: 'Called demo-app /fix endpoint', color: 'var(--yellow)' },
                    { icon: '✅', label: 'App restored to healthy state', color: 'var(--green)' },
                    { icon: '📝', label: 'Audit log entry written', color: 'var(--blue)' },
                ].map((item, idx) => (
                    <div key={idx} style={styles.timelineRow}>
                        <span style={styles.timelineIcon}>{item.icon}</span>
                        <span style={{ ...styles.timelineLabel, color: item.color }}>
                            {item.label}
                        </span>
                    </div>
                ))}
            </div>

        </div>
    );
}

function DetailItem({ label, value, valueColor }) {
    return (
        <div style={styles.detailItem}>
            <div style={styles.detailLabel}>{label}</div>
            <div style={{ ...styles.detailValue, color: valueColor || 'var(--text-secondary)' }}>
                {value}
            </div>
        </div>
    );
}

const styles = {
    container: {
        margin: '12px',
        border: '1px solid var(--yellow)',
        background: 'var(--bg-card)',
        flexShrink: 0,
    },
    banner: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '14px 16px',
        background: '#2a1a00',
        borderBottom: '1px solid var(--yellow)',
    },
    bannerIcon: { fontSize: '20px', flexShrink: 0 },
    bannerContent: { flex: 1 },
    bannerTitle: {
        fontFamily: 'var(--font-mono)',
        fontSize: '13px',
        fontWeight: 700,
        color: 'var(--yellow)',
        letterSpacing: '0.08em',
        marginBottom: '4px',
    },
    bannerDesc: {
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        color: 'var(--text-muted)',
        lineHeight: 1.5,
    },
    dismissBtn: {
        background: 'transparent',
        border: 'none',
        color: 'var(--text-muted)',
        fontFamily: 'var(--font-mono)',
        fontSize: '14px',
        cursor: 'pointer',
        flexShrink: 0,
        padding: '4px 8px',
    },
    details: {
        padding: '14px',
        borderBottom: '1px solid var(--border)',
    },
    detailsGrid: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        gap: '12px',
    },
    detailItem: {},
    detailLabel: {
        fontFamily: 'var(--font-mono)',
        fontSize: '9px',
        fontWeight: 600,
        color: 'var(--text-muted)',
        letterSpacing: '0.1em',
        marginBottom: '4px',
    },
    detailValue: {
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        fontWeight: 600,
    },
    timeline: {
        padding: '12px 14px',
    },
    timelineTitle: {
        fontFamily: 'var(--font-mono)',
        fontSize: '9px',
        fontWeight: 600,
        color: 'var(--text-muted)',
        letterSpacing: '0.1em',
        marginBottom: '10px',
    },
    timelineRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '5px 0',
        borderBottom: '1px solid var(--border)',
    },
    timelineIcon: { fontSize: '12px', flexShrink: 0 },
    timelineLabel: {
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
    },
};
