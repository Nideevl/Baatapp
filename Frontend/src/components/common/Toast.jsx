export function Toast({ toasts, dismiss }) {
  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 16,
        right: 16,
        zIndex: 1000,
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}  // Now using unique string ID
          onClick={() => dismiss(t.id)}
          style={{
            background: t.type === "error" ? "#FCEBEB" : "#EAF3DE",
            color: t.type === "error" ? "#A32D2D" : "#3B6D11",
            border: `0.5px solid ${t.type === "error" ? "#F09595" : "#97C459"}`,
            borderRadius: 8,
            padding: "10px 16px",
            fontSize: 13,
            cursor: "pointer",
            maxWidth: 320,
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          }}
        >
          {t.msg}
        </div>
      ))}
    </div>
  );
}