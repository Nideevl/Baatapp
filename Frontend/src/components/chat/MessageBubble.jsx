// MessageBubble.jsx
export function MessageBubble({ msg, isOwn }) {
  const getStatusIcon = () => {
    switch(msg.status) {
      case 'SENDING':
        return <span style={{ fontSize: 11, color: '#999' }}>⏳</span>;
      case 'SENT':
        return <span style={{ fontSize: 11, color: '#999' }}>✓</span>;
      case 'DELIVERED':
        return <span style={{ fontSize: 11, color: '#534AB7' }}>✓✓</span>;
      case 'SEEN':
        return <span style={{ fontSize: 11, color: '#534AB7' }}>👁️</span>;
      case 'FAILED':
        return <span style={{ fontSize: 11, color: '#e53e3e' }}>⚠️</span>;
      default:
        return null;
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: isOwn ? 'flex-end' : 'flex-start', marginBottom: 8 }}>
      <div style={{
        maxWidth: '70%',
        padding: '8px 12px',
        borderRadius: 12,
        background: isOwn ? '#534AB7' : 'var(--color-background-secondary)',
        color: isOwn ? '#EEEDFE' : 'var(--color-text-primary)',
      }}>
        <div>{msg.content}</div>
        <div style={{ fontSize: 10, marginTop: 4, opacity: 0.7, display: 'flex', gap: 4, alignItems: 'center', justifyContent: 'flex-end' }}>
          <span>{msg.sentAt ? new Date(msg.sentAt).toLocaleTimeString() : 'Sending...'}</span>
          {isOwn && getStatusIcon()}
        </div>
      </div>
    </div>
  );
}