import { useState, useEffect, useCallback, useRef } from "react";
import SockJS from "sockjs-client";
import { useHeartbeat } from "./hooks/useHeartbeat";
import { useAuth } from "./hooks/useAuth";
import { Client } from "@stomp/stompjs";
import { apiFetch } from "./utils/api";
import { useToasts } from "./hooks/useToasts";
import { AuthScreen } from "./components/auth/AuthScreen";
import { Toast } from "./components/common/Toast";
import { Avatar } from "./components/common/Avatar";
import { ConversationList } from "./components/conversation/ConversationList";
import { ChatWindow } from "./components/chat/ChatWindow";
import { UserSearchModal } from "./components/search/UserSearchModal";
import { FriendRequests } from "./components/FriendRequests";
import { API } from "./utils/constants";

export default function BaatApp() {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem("baat_auth");
    return saved ? JSON.parse(saved) : null;
  });
  const [conversations, setConversations] = useState([]);
  const [friends, setFriends] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [convLoading, setConvLoading] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [showGlobalSearch, setShowGlobalSearch] = useState(false);
  const [showGroupCreator, setShowGroupCreator] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState([]);


    const isAuthenticated = !!auth?.token;
    const authToken = auth?.token;

    useHeartbeat(isAuthenticated, authToken);

  const stompRef = useRef(null);
  const subscriptionRef = useRef(null);
  const conversationSubscriptionRef = useRef(null);
  const toast = useToasts();

  const token = auth?.token;
  const username = auth?.username;

  // Connect WebSocket and subscribe to conversation
  const connectWS = useCallback((convId) => {
    if (!token) return;

    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe();
      subscriptionRef.current = null;
    }

    if (stompRef.current?.connected) {
      if (convId) {
        subscriptionRef.current = stompRef.current.subscribe(
          `/topic/conversation/${convId}`,
          (frame) => {
            try {
              const msg = JSON.parse(frame.body);
              setMessages((prev) => {
                if (prev.some((m) => m.id && m.id === msg.id)) return prev;
                return [...prev, msg];
              });
            } catch (e) {
              console.error("Failed to parse message", e);
            }
          }
        );
      }
      return;
    }

    const sock = new SockJS(`${API}/ws/chat`);
    const client = new Client({
      webSocketFactory: () => sock,
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      debug: (str) => console.log("[Stomp]", str),
      onConnect: () => {
        console.log("✓ WebSocket connected");
        setWsConnected(true);

        // Subscribe to current conversation if any
        if (convId) {
          subscriptionRef.current = client.subscribe(
            `/topic/conversation/${convId}`,
            (frame) => {
              try {
                const msg = JSON.parse(frame.body);
                setMessages((prev) => {
                  if (prev.some((m) => m.id && m.id === msg.id)) return prev;
                  return [...prev, msg];
                });
              } catch (e) {
                console.error("Failed to parse message", e);
              }
            }
          );
        }

        // Subscribe to new conversations notifications
        conversationSubscriptionRef.current = client.subscribe(
          `/user/${username}/queue/conversations`,
          (frame) => {
            try {
              const newConversation = JSON.parse(frame.body);
              setConversations((prev) => {
                if (prev.some((c) => c.id === newConversation.id)) return prev;
                toast.add(`Added to ${newConversation.name}`, "info");
                return [newConversation, ...prev];
              });
            } catch (e) {
              console.error("Failed to parse new conversation", e);
            }
          }
        );
      },
      onStompError: (error) => {
        console.error("✗ WebSocket error:", error);
        setWsConnected(false);
        toast.add("Failed to connect to messaging", "error");
      },
    });

    stompRef.current = client;
    client.activate();
  }, [token, username]);

  const disconnectWS = useCallback(() => {
    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe();
      subscriptionRef.current = null;
    }
    if (conversationSubscriptionRef.current) {
      conversationSubscriptionRef.current.unsubscribe();
      conversationSubscriptionRef.current = null;
    }
    if (stompRef.current?.connected) {
      stompRef.current.deactivate();
    }
    stompRef.current = null;
    setWsConnected(false);
  }, []);

const sendMessage = useCallback(
  (content) => {
    if (!stompRef.current?.connected || !activeConv) return;

    const tempId = Date.now();
    const optimisticMessage = {
      id: tempId,
      conversationId: activeConv.id,
      senderUsername: username,
      content: content,
      sentAt: new Date().toISOString(),
      status: "SENDING",
      isOptimistic: true, // Mark as temp
    };
    setMessages((prev) => [...prev, optimisticMessage]);

    stompRef.current.publish({
      destination: `/app/chat/${activeConv.id}`,
      body: JSON.stringify({
        conversationId: activeConv.id,
        senderUsername: username,
        content: content,
      }),
    });
  },
  [activeConv, username]
);

  const onAuth = (token, username) => {
    const a = { token, username };
    setAuth(a);
    localStorage.setItem("baat_auth", JSON.stringify(a));
    localStorage.setItem("token", token);
    localStorage.setItem("username", username);
  };

  const logout = () => {
    disconnectWS();
    setAuth(null);
    setConversations([]);
    setFriends([]);
    setActiveConv(null);
    setMessages([]);
    localStorage.removeItem("baat_auth");
    localStorage.removeItem("token");
    localStorage.removeItem("username");
  };

  const loadConversations = useCallback(async () => {
    if (!token) return;
    setConvLoading(true);
    try {
      const data = await apiFetch("/api/conversations", {});
      setConversations(data);
    } catch (e) {
      toast.add(e.message, "error");
    }
    setConvLoading(false);
  }, [token]);

  const loadFriends = useCallback(async () => {
    if (!token) return;
    try {
      const data = await apiFetch(
        "/api/users/search/connected?query=&page=0&size=100",
        {}
      );
      setFriends(data.content || []);
    } catch (e) {
      console.error("Failed to load friends", e);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      loadConversations();
      loadFriends();
      connectWS(null);
    }
    return () => disconnectWS();
  }, [token, loadConversations, loadFriends, connectWS, disconnectWS]);

const selectConversation = async (conv) => {
  if (activeConv?.id === conv.id) return;

  setActiveConv(conv);
  setMessages(conv.messages || []);

  // Re-subscribe to new conversation
  if (subscriptionRef.current) {
    subscriptionRef.current.unsubscribe();
    subscriptionRef.current = null;
  }

  if (stompRef.current?.connected) {
    // FIX: Use stompRef.current, not client
    subscriptionRef.current = stompRef.current.subscribe(
      `/topic/conversation/${conv.id}`,  // Make sure conv.id exists
      (frame) => {
        try {
          const msg = JSON.parse(frame.body);
          setMessages((prev) => {
            if (msg.senderUsername === username && !msg.isOptimistic) {
              const filtered = prev.filter(
                (m) => !(m.senderUsername === username && m.content === msg.content && m.isOptimistic)
              );
              return [...filtered, msg];
            }
            if (prev.some((m) => m.id && m.id === msg.id)) return prev;
            return [...prev, msg];
          });
        } catch (e) {
          console.error("Failed to parse message", e);
        }
      }
    );
  }

  try {
    const fresh = await apiFetch(`/api/conversations/${conv.id}`, {});
    setActiveConv(fresh);
    setMessages(fresh.messages || []);
  } catch (e) {
    console.error("Failed to load conversation", e);
  }
};

// REPLACE the old createGroupWithMembers with:

const createGroupWithMembers = async (members) => {
  if (!members || members.length === 0) {
    toast.add("Please select at least one member", "error");
    return;
  }

  const groupName = prompt(
    "Enter group name:",
    `${members.map((m) => m.username).join(", ")}'s Group`
  );
  if (!groupName) return;

  try {
    const conversation = await apiFetch("/api/conversations/group", {  // Changed to /group
      method: "POST",
      body: JSON.stringify({
        name: groupName,
        members: members.map((m) => m.username),
      }),
    });

    toast.add(`Group "${conversation.name}" created successfully`);
    setConversations((prev) => [conversation, ...prev]);
    setShowGroupCreator(false);
    setSelectedMembers([]);
    selectConversation(conversation);
  } catch (error) {
    toast.add(error.message, "error");
  }
};

const handleUserSelected = async (user) => {
  try {
    await apiFetch(`/api/users/friend-request/${user.username}`, {
      method: "POST",
    });
    toast.add(`Friend request sent to ${user.username} ✉️`, "success");
  } catch (error) {
    console.log("Error:", error.message);
    toast.add(error.message, "error");
  }
};
// For starting a chat with a friend (DM)
const startDirectMessage = async (friend) => {
  try {
    const conversation = await apiFetch("/api/conversations/dm", {
      method: "POST",
      body: JSON.stringify({ otherUsername: friend.username })
    });

    // Add the friend's username directly to the conversation object
    conversation.otherParticipant = friend.username;

    toast.add(`Started chat with ${friend.username}`);
    selectConversation(conversation);
  } catch (error) {
    toast.add(error.message, "error");
  }
};

// For creating a group
const createGroup = async (name, members) => {
    try {
        const conversation = await apiFetch("/api/conversations/group", {
            method: "POST",
            body: JSON.stringify({
                name: name,
                members: members.map(m => m.username)
            })
        });
        toast.add(`Group "${name}" created`);
        selectConversation(conversation);
    } catch (error) {
        toast.add(error.message, "error");
    }
};

  if (!auth) {
    return (
      <>
        <AuthScreen onAuth={onAuth} toast={toast} />
        <Toast toasts={toast.toasts} dismiss={toast.dismiss} />
      </>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        overflow: "hidden",
        fontFamily: "var(--font-sans)",
      }}
    >
      <Toast toasts={toast.toasts} dismiss={toast.dismiss} />

      {/* Sidebar */}
      <div
        style={{
          width: 280,
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          borderRight: "0.5px solid var(--color-border-tertiary)",
          background: "var(--color-background-primary)",
        }}
      >
        <div
          style={{
            padding: "14px 14px 10px",
            borderBottom: "0.5px solid var(--color-border-tertiary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 7,
                background: "#EEEDFE",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                  stroke="#534AB7"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span style={{ fontWeight: 500, fontSize: 14 }}>BaatApp</span>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {/* Global search button */}
            <button
              onClick={() => setShowGlobalSearch(true)}
              title="Search users globally"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--color-text-secondary)",
                padding: 4,
                borderRadius: 6,
                display: "flex",
                alignItems: "center",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            {/* Group creation button */}
            <button
              onClick={() => setShowGroupCreator(true)}
              title="Create group with friends"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--color-text-secondary)",
                padding: 4,
                borderRadius: 6,
                display: "flex",
                alignItems: "center",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        <ConversationList
          conversations={conversations}
          friends={friends}
          activeId={activeConv?.id}
          onSelect={selectConversation}
          onFriendSelect={startDirectMessage}
          loading={convLoading}
          currentUsername={username}
        />

        <div
          style={{
            padding: "10px 14px",
            borderTop: "0.5px solid var(--color-border-tertiary)",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Avatar name={username} size={32} />
          <div style={{ flex: 1, overflow: "hidden" }}>
            <p
              style={{
                margin: 0,
                fontWeight: 500,
                fontSize: 13,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {username}
            </p>
          </div>
          <FriendRequests username={username} toast={toast} />
          <button
            onClick={logout}
            title="Sign out"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "var(--color-text-tertiary)",
              padding: 4,
              borderRadius: 6,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      <ChatWindow
        conversation={activeConv}
        messages={messages}
        onSend={sendMessage}
        username={username}
        wsConnected={wsConnected}
      />

      {/* Global Search Modal */}
      {showGlobalSearch && (
        <UserSearchModal
          isOpen={showGlobalSearch}
          onClose={() => setShowGlobalSearch(false)}
          onSelect={handleUserSelected}
          title="Search Users"
          searchType="global"
          placeholder="Search any user by username or email..."
          multiple={false}
          currentUsername={username}
        />
      )}

      {/* Group Creator Modal */}
      {showGroupCreator && (
        <UserSearchModal
          isOpen={showGroupCreator}
          onClose={() => {
            setShowGroupCreator(false);
            setSelectedMembers([]);
          }}
          onSelect={(members) => {
            setSelectedMembers(members);
            createGroupWithMembers(members);
          }}
          title="Create Group"
          searchType="connected"
          placeholder="Search your friends..."
          multiple={true}
          selectedUsers={selectedMembers}
          currentUsername={username}
        />
      )}
    </div>
  );
}