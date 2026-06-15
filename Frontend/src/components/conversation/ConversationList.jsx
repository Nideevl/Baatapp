import { ConversationItem } from "./ConversationItem";
import { Avatar } from "../common/Avatar";

export function ConversationList({ conversations, friends, activeId, onSelect, onFriendSelect, loading }) {
  console.log(friends);
  console.log(conversations);

  if (loading) {
    return (
      <div style={{ padding: "1rem", display: "flex", flexDirection: "column", gap: 8 }}>
        {[1, 2, 3].map((i) => (
          <div key={i} style={{ height: 60, borderRadius: 8, background: "var(--color-background-secondary)", opacity: 0.5 }} />
        ))}
      </div>
    );
  }

  const hasConversations = conversations && conversations.length > 0;
  const hasFriends = friends && friends.length > 0;

  if (!hasConversations && !hasFriends) {
    return (
      <div style={{ padding: "2rem 1rem", textAlign: "center", color: "var(--color-text-tertiary)", fontSize: 13 }}>
        No conversations yet.
        <br />Create one to get started.
      </div>
    );
  }

  return (
    <div style={{ overflowY: "auto", flex: 1 }}>
      {/* Friends Section (Direct Messages) */}
      {hasFriends && (
        <div style={{ marginBottom: "16px" }}>
          <div style={{
            padding: "8px 16px",
            fontSize: "11px",
            fontWeight: 500,
            letterSpacing: "0.5px",
            color: "var(--color-text-tertiary)",
            textTransform: "uppercase"
          }}>
            Direct Messages — {friends.length}
          </div>
          {friends.map((friend) => (
            <div
              key={friend.username}
              onClick={() => onFriendSelect(friend)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "10px 16px",
                cursor: "pointer",
                transition: "background 0.2s",
                background: "transparent"
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "var(--color-background-secondary)"}
              onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
            >
              <Avatar name={friend.username} size={32} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontWeight: 500,
                  fontSize: "14px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis"
                }}>
                  {friend.username}
                </div>
                <div style={{
                  fontSize: "11px",
                  color: "var(--color-text-tertiary)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis"
                }}>
                  {friend.email || "Friend"}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Divider between friends and groups */}
      {hasFriends && hasConversations && (
        <div style={{
          margin: "8px 16px",
          height: "1px",
          background: "var(--color-border-tertiary)"
        }} />
      )}

      {/* Conversations Section (Groups) */}
      {hasConversations && (
        <>
          <div style={{
            padding: "8px 16px",
            fontSize: "11px",
            fontWeight: 500,
            letterSpacing: "0.5px",
            color: "var(--color-text-tertiary)",
            textTransform: "uppercase"
          }}>
            Groups — {conversations.length}
          </div>
          {conversations.map((c) => (
            <ConversationItem
              key={c.id}
              conversation={c}
              isActive={c.id === activeId}
              onSelect={onSelect}
              currentUsername={currentUsername}
            />
          ))}
        </>
      )}
    </div>
  );
}