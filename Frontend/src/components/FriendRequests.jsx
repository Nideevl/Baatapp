// FriendRequests.jsx - Fixed version
import { useState, useEffect } from "react";
import { apiFetch } from "../utils/api";

export function FriendRequests({ username, toast }) {
  const [requests, setRequests] = useState([]);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load requests on component mount AND periodically
  const loadRequests = async () => {
    if (!username) return;
    setLoading(true);
    try {
      const data = await apiFetch("/api/users/friend-requests/pending", {});
      setRequests(data);
    } catch (error) {
      console.error("Failed to load requests", error);
    }
    setLoading(false);
  };

  // Auto-load when component mounts
  useEffect(() => {
    loadRequests();

    // Optional: Poll every 10 seconds for new requests
    const interval = setInterval(loadRequests, 10000);
    return () => clearInterval(interval);
  }, [username]);

  // Also load when modal is opened (to refresh)
  useEffect(() => {
    if (show) {
      loadRequests();
    }
  }, [show]);

  const acceptRequest = async (requestId) => {
    try {
      await apiFetch(`/api/users/friend-request/accept/${requestId}`, {
        method: "POST",
      });
      toast.add("Friend request accepted! 🎉");
      loadRequests(); // Refresh after accepting
    } catch (error) {
      toast.add(error.message, "error");
    }
  };

  const rejectRequest = async (requestId) => {
    try {
      await apiFetch(`/api/users/friend-request/reject/${requestId}`, {
        method: "POST",
      });
      toast.add("Friend request rejected", "info");
      loadRequests(); // Refresh the list
    } catch (error) {
      toast.add(error.message, "error");
    }
  };

  return (
    <>
      <button
        onClick={() => setShow(!show)}
        style={{
          position: "relative",
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: "6px",
          borderRadius: "8px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "background 0.2s",
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = "rgba(83, 74, 183, 0.1)"}
        onMouseLeave={(e) => e.currentTarget.style.background = "none"}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
        {requests.length > 0 && (
          <span style={{
            position: "absolute",
            top: "-2px",
            right: "-2px",
            background: "#E24B4A",
            color: "white",
            borderRadius: "50%",
            width: "18px",
            height: "18px",
            fontSize: "10px",
            fontWeight: "bold",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 0 2px var(--color-background-primary)",
          }}>
            {requests.length}
          </span>
        )}
      </button>

      {show && (
        <>
          <div
            onClick={() => setShow(false)}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0,0,0,0.3)",
              zIndex: 999,
            }}
          />

          <div style={{
            position: "absolute",
            top: "60px",
            right: "16px",
            width: "320px",
            background: "var(--color-background-primary)",
            borderRadius: "12px",
            boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.02)",
            zIndex: 1000,
            overflow: "hidden",
            border: "0.5px solid var(--color-border-tertiary)",
          }}>
            <div style={{
              padding: "16px",
              borderBottom: "0.5px solid var(--color-border-tertiary)",
              background: "var(--color-background-secondary)",
            }}>
              <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 600, color: "var(--color-text-primary)" }}>
                Friend Requests
              </h3>
              <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--color-text-tertiary)" }}>
                {loading ? "Loading..." : `${requests.length} pending ${requests.length === 1 ? "request" : "requests"}`}
              </p>
            </div>

            <div style={{ maxHeight: "400px", overflowY: "auto" }}>
              {loading ? (
                <div style={{ padding: "48px 24px", textAlign: "center", color: "var(--color-text-tertiary)" }}>
                  Loading...
                </div>
              ) : requests.length === 0 ? (
                <div style={{
                  padding: "48px 24px",
                  textAlign: "center",
                  color: "var(--color-text-tertiary)",
                }}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ marginBottom: "12px", opacity: 0.5 }}>
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <p style={{ margin: 0, fontSize: "13px" }}>No pending requests</p>
                </div>
              ) : (
                <div style={{ padding: "8px" }}>
                  {requests.map((req, index) => (
                    <div
                      key={req.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "12px",
                        marginBottom: index === requests.length - 1 ? 0 : "8px",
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
                          {req.requesterUsername?.[0]?.toUpperCase() || "?"}
                        </div>
                        <div>
                          <div style={{ fontWeight: 500, fontSize: "14px", color: "var(--color-text-primary)" }}>
                            {req.requesterUsername}
                          </div>
                          <div style={{ fontSize: "11px", color: "var(--color-text-tertiary)" }}>
                            Wants to connect
                          </div>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          onClick={() => acceptRequest(req.id)}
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
                          Accept
                        </button>
                        <button
                          onClick={() => rejectRequest(req.id)}
                          style={{
                            background: "none",
                            border: "0.5px solid var(--color-border-tertiary)",
                            borderRadius: "6px",
                            padding: "6px 12px",
                            fontSize: "12px",
                            fontWeight: 500,
                            cursor: "pointer",
                            color: "var(--color-text-secondary)",
                          }}
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}