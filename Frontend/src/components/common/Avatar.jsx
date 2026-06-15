import { getInitials, avatarColor } from "../../utils/helpers";

export function Avatar({ name, size = 36 }) {
  const { bg, text } = avatarColor(name);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: bg,
        color: text,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 500,
        fontSize: size * 0.38,
        flexShrink: 0,
      }}
    >
      {getInitials(name)}
    </div>
  );
}