import { getInitials, formatDate } from "../../utils/helpers";

export function ConversationItem({ conversation, isActive, onSelect }) {
  const last = conversation.messages?.[conversation.messages.length - 1];

  return (
    <div
      onClick={() => onSelect(conversation)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 14px",
        cursor: "pointer",
        background: isActive ? "var(--color-background-secondary)" : "transparent",
        borderLeft: isActive ? "2px solid #534AB7" : "2px solid transparent",
        transition: "background 0.1s",
      }}
    >
      <div
        style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          background: "#EEEDFE",
          color: "#534AB7",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 11,
          fontWeight: 500,
          flexShrink: 0,
        }}
      >
        {getInitials(conversation.name)}
      </div>
      <div style={{ flex: 1, overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontWeight: 500, fontSize: 13 }}>{conversation.name}</span>
          {last && <span style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>{formatDate(last.sentAt)}</span>}
        </div>
        {last ? (
          <p style={{ margin: 0, fontSize: 12, color: "var(--color-text-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            <strong style={{ fontWeight: 500 }}>{last.senderUsername}: </strong>{last.content}
          </p>
        ) : (
          <p style={{ margin: 0, fontSize: 12, color: "var(--color-text-tertiary)" }}>No messages yet</p>
        )}
      </div>
    </div>
  );
}