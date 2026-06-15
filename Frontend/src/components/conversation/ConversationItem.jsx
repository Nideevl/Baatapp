import { getInitials, formatChatDate } from "../../utils/helpers";

export function ConversationItem({ conversation, isActive, onSelect, currentUsername }) {
  const last = conversation.messages?.[conversation.messages.length - 1];

  // Calculate display name - handle both 'group' and 'isGroup'
  let displayName = "Unknown";
  let avatarInitials = "?";

  const isGroup = conversation.isGroup || conversation.group;

  if (isGroup) {
    displayName = conversation.name || "Group";
    avatarInitials = getInitials(displayName);
  } else {
    // For DMs: the name field might contain the other person's username
    if (conversation.name && conversation.name !== currentUsername) {
      displayName = conversation.name;
    } else {
      displayName = "Unknown";
    }
    avatarInitials = getInitials(displayName);
  }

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
        {avatarInitials}
      </div>
      <div style={{ flex: 1, overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontWeight: 500, fontSize: 13 }}>{displayName}</span>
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