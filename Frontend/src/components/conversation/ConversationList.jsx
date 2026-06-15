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
      {/* Conversations Section */}
      {hasConversations && (
        <>
          {conversations.map((c) => (
            <ConversationItem
              key={c.id}
              conversation={c}
              isActive={c.id === activeId}
              onSelect={onSelect}
            />
          ))}
        </>
      )}

    </div>
  );
}