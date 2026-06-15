import { useState, useEffect } from "react";
import { apiFetch } from "../utils/api";

export function CooldownStatus({ username, targetUsername, toast }) {
  const [cooldownRemaining, setCooldownRemaining] = useState(null);
  const [loading, setLoading] = useState(false);

  const checkCooldown = async () => {
    if (!username || !targetUsername) return;
    setLoading(true);
    try {
      const data = await apiFetch(`/api/users/check-cooldown/${targetUsername}`, {});
      if (data.hasCooldown) {
        setCooldownRemaining(data.remainingTime);
      } else {
        setCooldownRemaining(null);
      }
    } catch (error) {
      console.error("Failed to check cooldown", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (targetUsername) {
      checkCooldown();
      // Poll every 60 seconds to update the timer
      const interval = setInterval(checkCooldown, 60000);
      return () => clearInterval(interval);
    }
  }, [targetUsername]);

  if (!cooldownRemaining) return null;

  return (
    <div style={{
      fontSize: "12px",
      color: "#E24B4A",
      marginTop: "8px",
      padding: "8px",
      background: "rgba(226, 75, 74, 0.1)",
      borderRadius: "6px",
      textAlign: "center"
    }}>
      ⏳ Cannot send request for {cooldownRemaining}
    </div>
  );
}