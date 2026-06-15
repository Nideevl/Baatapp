import { useState } from "react";
import { apiFetch } from "../utils/api";
import { CooldownStatus } from "./CooldownStatus";

export function GlobalSearch({ username, toast }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const searchUsers = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const data = await apiFetch(`/api/users/search/global?query=${encodeURIComponent(query)}&page=0&size=20`, {});
      setResults(data.content || []);
    } catch (error) {
      toast.add(error.message, "error");
    }
    setLoading(false);
  };

const sendFriendRequest = async (targetUsername) => {
  try {
    await apiFetch(`/api/users/friend-request/${targetUsername}`, {
      method: "POST",
    });
    toast.add(`Friend request sent to ${targetUsername} ✉️`);
    setSelectedUser(null);
  } catch (error) {
    console.log("Full error object:", error);
    console.log("Error message:", error.message);
    toast.add(error.message, "error");
  }
};

  return (
    <div style={{ padding: "16px" }}>
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && searchUsers()}
          placeholder="Search users by username or email..."
          style={{
            flex: 1,
            padding: "10px 12px",
            borderRadius: "8px",
            border: "0.5px solid var(--color-border-tertiary)",
            background: "var(--color-background-secondary)",
            color: "var(--color-text-primary)",
            fontSize: "14px",
          }}
        />
        <button
          onClick={searchUsers}
          style={{
            padding: "8px 16px",
            background: "#534AB7",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: 500,
          }}
        >
          Search
        </button>
      </div>

      {loading && <div style={{ textAlign: "center", padding: "32px" }}>Searching...</div>}

      {!loading && results.length === 0 && query && (
        <div style={{ textAlign: "center", padding: "32px", color: "var(--color-text-tertiary)" }}>
          No users found
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {results.map((user) => (
          <div
            key={user.username}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px",
              borderRadius: "8px",
              background: "var(--color-background-secondary)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{
                width: "40px",
                height: "40px",
                borderRadius: "20px",
                background: "#EEEDFE",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "16px",
                fontWeight: 600,
                color: "#534AB7",
              }}>
                {user.username[0]?.toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 500, fontSize: "14px" }}>{user.username}</div>
                <div style={{ fontSize: "11px", color: "var(--color-text-tertiary)" }}>{user.email}</div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
              <button
                onClick={() => {
                  setSelectedUser(user);
                  sendFriendRequest(user.username);
                }}
                style={{
                  background: "#534AB7",
                  color: "#EEEDFE",
                  border: "none",
                  borderRadius: "6px",
                  padding: "6px 12px",
                  fontSize: "12px",
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                Add Friend
              </button>

              <CooldownStatus
                username={username}
                targetUsername={user.username}
                toast={toast}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}