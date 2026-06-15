import { useState } from "react";
import { apiFetch } from "../../utils/api";

export function AuthScreen({ onAuth, toast }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", password: "", email: "" });
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!form.username || !form.password) {
      toast.add("Username and password are required.", "error");
      return;
    }
    setLoading(true);
    try {
      const data = await apiFetch(`/api/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(form),
      });
      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('username', data.username);
      }
      onAuth(data.token, data.username);
    } catch (e) {
      toast.add(e.message, "error");
    }
    setLoading(false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--color-background-tertiary)",
      }}
    >
      <div
        style={{
          background: "var(--color-background-primary)",
          border: "0.5px solid var(--color-border-tertiary)",
          borderRadius: 16,
          padding: "2.5rem 2rem",
          width: "100%",
          maxWidth: 380,
        }}
      >
        <div style={{ marginBottom: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: "#EEEDFE",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="#3C3489" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span style={{ fontWeight: 500, fontSize: 17 }}>BaatApp</span>
          </div>
          <p style={{ color: "var(--color-text-secondary)", fontSize: 14, margin: 0 }}>
            {mode === "login" ? "Sign in to your account" : "Create a new account"}
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <label style={{ fontSize: 12, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>
              Username
            </label>
            <input
              value={form.username}
              onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
              placeholder="john"
              style={{ width: "100%", boxSizing: "border-box" }}
              onKeyDown={(e) => e.key === "Enter" && submit()}
            />
          </div>

          {mode === "register" && (
            <div>
              <label style={{ fontSize: 12, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>
                Email
              </label>
              <input
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="john@example.com"
                type="email"
                style={{ width: "100%", boxSizing: "border-box" }}
                onKeyDown={(e) => e.key === "Enter" && submit()}
              />
            </div>
          )}

          <div>
            <label style={{ fontSize: 12, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>
              Password
            </label>
            <input
              value={form.password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              placeholder="••••••••"
              type="password"
              style={{ width: "100%", boxSizing: "border-box" }}
              onKeyDown={(e) => e.key === "Enter" && submit()}
            />
          </div>

          <button
            onClick={submit}
            disabled={loading}
            style={{
              marginTop: 4,
              background: "#534AB7",
              color: "#EEEDFE",
              border: "none",
              borderRadius: 8,
              padding: "10px 0",
              fontWeight: 500,
              fontSize: 14,
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
          </button>
        </div>

        <p style={{ textAlign: "center", fontSize: 13, color: "var(--color-text-secondary)", marginTop: "1.5rem", marginBottom: 0 }}>
          {mode === "login" ? "No account?" : "Have an account?"}{" "}
          <span
            onClick={() => { setMode(mode === "login" ? "register" : "login"); setForm({ username: "", password: "", email: "" }); }}
            style={{ color: "#534AB7", cursor: "pointer", fontWeight: 500 }}
          >
            {mode === "login" ? "Register" : "Sign in"}
          </span>
        </p>
      </div>
    </div>
  );
}