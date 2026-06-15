// components/search/UserSearchModal.jsx
import { useState, useEffect, useRef, useCallback } from "react";
import { apiFetch } from "../../utils/api";

export function UserSearchModal({
  isOpen,
  onClose,
  onSelect,
  title,
  searchType, // 'global' or 'connected'
  placeholder = "Search users...",
  multiple = false,
  selectedUsers = [],
  currentUsername
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(selectedUsers);
  const observerRef = useRef();
  const lastElementRef = useRef();

  const searchUsers = useCallback(async (searchQuery, pageNum, reset = false) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const data = await apiFetch(
        `/api/users/search/${searchType}?query=${encodeURIComponent(searchQuery)}&page=${pageNum}&size=20`,
        { method: "GET" }
      );

      const newResults = data.content || [];
      if (reset) {
        setResults(newResults);
      } else {
        setResults(prev => [...prev, ...newResults]);
      }
      setHasMore(!data.last);
      setPage(pageNum);
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setLoading(false);
    }
  }, [searchType]);

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timeoutId = setTimeout(() => {
      searchUsers(query, 0, true);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query, searchUsers]);

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (!observerRef.current) {
      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore && !loading && query.trim()) {
            searchUsers(query, page + 1, false);
          }
        },
        { threshold: 0.1 }
      );
    }

    if (lastElementRef.current) {
      observerRef.current.observe(lastElementRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [results, hasMore, loading, query, page, searchUsers]);

  const toggleSelect = (user) => {
    if (multiple) {
      if (selected.some(u => u.username === user.username)) {
        setSelected(selected.filter(u => u.username !== user.username));
      } else {
        setSelected([...selected, user]);
      }
    } else {
      setSelected([user]);
      onSelect(user);
      onClose();
    }
  };

  const handleSubmit = () => {
    if (multiple && selected.length > 0) {
      onSelect(selected);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "var(--color-background-primary)",
          borderRadius: 16,
          width: 400,
          maxHeight: 500,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)",
        }}
      >
        <div style={{ padding: "1rem", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
            <span style={{ fontWeight: 600, fontSize: 16 }}>{title}</span>
            <button
              onClick={onClose}
              style={{ background: "none", border: "none", fontSize: 24, cursor: "pointer", color: "var(--color-text-secondary)" }}
            >
              ×
            </button>
          </div>
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            style={{
              width: "100%",
              padding: "8px 12px",
              borderRadius: 8,
              border: "0.5px solid var(--color-border-tertiary)",
              background: "var(--color-background-secondary)",
              fontSize: 14,
              outline: "none",
            }}
          />
        </div>

        {/* Selected users chips (for multiple selection) */}
        {multiple && selected.length > 0 && (
          <div style={{ padding: "0.75rem 1rem", borderBottom: "0.5px solid var(--color-border-tertiary)", display: "flex", flexWrap: "wrap", gap: 8 }}>
            {selected.map(user => (
              <span
                key={user.username}
                style={{
                  background: "#534AB7",
                  color: "#EEEDFE",
                  padding: "4px 8px",
                  borderRadius: 16,
                  fontSize: 12,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                {user.username}
                <button
                  onClick={() => toggleSelect(user)}
                  style={{ background: "none", border: "none", color: "white", cursor: "pointer", fontSize: 14, padding: 0, lineHeight: 1 }}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Search results */}
        <div style={{ overflowY: "auto", flex: 1, padding: "0.5rem 0" }}>
          {results.map((user, index) => (
            <div
              key={user.username}
              ref={index === results.length - 1 ? lastElementRef : null}
              onClick={() => toggleSelect(user)}
              style={{
                padding: "0.75rem 1rem",
                display: "flex",
                alignItems: "center",
                gap: 12,
                cursor: "pointer",
                background: selected.some(u => u.username === user.username) ? "rgba(83, 74, 183, 0.1)" : "transparent",
                transition: "background 0.2s",
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "var(--color-background-secondary)"}
              onMouseLeave={(e) => {
                if (!selected.some(u => u.username === user.username)) {
                  e.currentTarget.style.background = "transparent";
                }
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  background: "#EEEDFE",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 500,
                  color: "#534AB7",
                }}
              >
                {user.username[0].toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, fontSize: 14 }}>{user.username}</div>
                {user.email && <div style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>{user.email}</div>}
              </div>
              {multiple && selected.some(u => u.username === user.username) && (
                <span style={{ color: "#534AB7", fontSize: 18 }}>✓</span>
              )}
            </div>
          ))}
          {loading && (
            <div style={{ textAlign: "center", padding: "1rem", color: "var(--color-text-tertiary)" }}>
              Loading...
            </div>
          )}
          {!loading && results.length === 0 && query && (
            <div style={{ textAlign: "center", padding: "2rem", color: "var(--color-text-tertiary)" }}>
              No users found
            </div>
          )}
          {!loading && !query && (
            <div style={{ textAlign: "center", padding: "2rem", color: "var(--color-text-tertiary)" }}>
              Start typing to search...
            </div>
          )}
        </div>

        {multiple && selected.length > 0 && (
          <div style={{ padding: "1rem", borderTop: "0.5px solid var(--color-border-tertiary)" }}>
            <button
              onClick={handleSubmit}
              style={{
                width: "100%",
                background: "#534AB7",
                color: "#EEEDFE",
                border: "none",
                borderRadius: 8,
                padding: "10px",
                fontWeight: 500,
                cursor: "pointer",
                fontSize: 14,
              }}
            >
              Add {selected.length} member{selected.length > 1 ? "s" : ""}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}