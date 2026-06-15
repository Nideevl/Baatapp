// ChatWindow.jsx
import { useRef, useEffect, useState } from "react";
import { Avatar } from "../common/Avatar";
import { MessageBubble } from "./MessageBubble";
import { getInitials } from "../../utils/helpers";

// ChatWindow.jsx - Updated display logic
export function ChatWindow({ conversation, messages, onSend, username, wsConnected }) {
  const [text, setText] = useState("");
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = () => {
    const trimmed = text.trim();
    if (!trimmed || !wsConnected) return;
    onSend(trimmed);
    setText("");
  };

  // Calculate display name
  let displayName = "Unknown";
  let avatarInitials = "?";
  let memberList = [];

  if (conversation) {
    const isGroup = conversation.isGroup || conversation.group;

    if (isGroup) {
      // For groups: use group name
      displayName = conversation.name || "Group";
      avatarInitials = getInitials(displayName);
      memberList = conversation.memberUsernames || [];
    } else {
      // For DMs: find the other person's username
      if (conversation.memberUsernames && conversation.memberUsernames.length > 0) {
        // If memberUsernames is populated
        const otherPerson = conversation.memberUsernames.find(u => u !== username);
        displayName = otherPerson || "Unknown";
      } else if (conversation.name && conversation.name !== username && conversation.name !== null) {
        // If name contains the other person's username
        displayName = conversation.name;
      } else {
        // Last resort: try to extract from conversation id or show placeholder
        displayName = "Chat";
      }
      avatarInitials = getInitials(displayName);
      memberList = [];
    }
  }

  if (!conversation) {
    return (
      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--color-text-tertiary)",
        background: "var(--color-background-tertiary)",
      }}>
        <div style={{ width: 56, height: 56, borderRadius: 14, background: "#EEEDFE", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="#534AB7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <p style={{ margin: 0, fontWeight: 500, fontSize: 15 }}>Select a conversation</p>
        <p style={{ margin: "4px 0 0", fontSize: 13 }}>or create a new one</p>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{
        padding: "12px 16px",
        borderBottom: "0.5px solid var(--color-border-tertiary)",
        display: "flex",
        alignItems: "center",
        gap: 10,
        background: "var(--color-background-primary)",
      }}>
        <div style={{ width: 36, height: 36, borderRadius: 9, background: "#EEEDFE", color: "#534AB7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 500 }}>
          {avatarInitials}
        </div>
        <div>
          <div style={{ fontWeight: 500, fontSize: 14 }}>{displayName}</div>
          <div style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>
            {(conversation.isGroup || conversation.group) ? (memberList.join(", ")) : ""}
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: wsConnected ? "#639922" : "#E24B4A" }} />
          <span style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>
            {wsConnected ? "Connected" : "Disconnected"}
          </span>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: 2, background: "var(--color-background-tertiary)" }}>
        {messages.length === 0 && (
          <div style={{ textAlign: "center", color: "var(--color-text-tertiary)", fontSize: 13, marginTop: 40 }}>
            No messages yet. Say hello!
          </div>
        )}
        {messages.map((msg) => (
          <MessageBubble key={msg.id ?? `${msg.senderUsername}-${msg.sentAt}`} msg={msg} isOwn={msg.senderUsername === username} />
        ))}
        <div ref={bottomRef} />
      </div>

      <div style={{
        padding: "10px 14px",
        borderTop: "0.5px solid var(--color-border-tertiary)",
        display: "flex",
        gap: 8,
        alignItems: "flex-end",
        background: "var(--color-background-primary)",
      }}>
        <textarea
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
          placeholder={wsConnected ? "Message…" : "Connecting…"}
          disabled={!wsConnected}
          rows={1}
          style={{
            flex: 1,
            resize: "none",
            lineHeight: 1.5,
            padding: "8px 12px",
            borderRadius: 20,
            fontSize: 14,
            fontFamily: "inherit",
            border: "0.5px solid var(--color-border-secondary)",
            background: "var(--color-background-secondary)",
            color: "var(--color-text-primary)",
            outline: "none",
            maxHeight: 120,
            overflowY: "auto",
          }}
        />
        <button
          onClick={send}
          disabled={!text.trim() || !wsConnected}
          style={{
            width: 38,
            height: 38,
            borderRadius: "50%",
            border: "none",
            background: text.trim() && wsConnected ? "#534AB7" : "var(--color-background-secondary)",
            color: text.trim() && wsConnected ? "#EEEDFE" : "var(--color-text-tertiary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: text.trim() && wsConnected ? "pointer" : "not-allowed",
            flexShrink: 0,
            transition: "background 0.15s",
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  );
}