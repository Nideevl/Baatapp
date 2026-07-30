import { useEffect } from 'react';

/**
 * Custom React hook for sending heartbeats to keep user marked as online
 * Sends heartbeat every 15 seconds (TTL is 30 seconds, so this keeps user online)
 *
 * Usage:
 * useHeartbeat(isAuthenticated, authToken);
 */
export const useHeartbeat = (isAuthenticated, authToken) => {
    useEffect(() => {
        if (!isAuthenticated || !authToken) return;

        const sendHeartbeat = async () => {
            try {
                const response = await fetch('http://localhost:8080/api/presence/heartbeat', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${authToken}`,
                        'Content-Type': 'application/json',
                    },
                });

                if (response.ok) {
                    console.log('✓ Heartbeat sent');
                } else {
                    console.error('Heartbeat failed:', response.status);
                }
            } catch (error) {
                console.error('Heartbeat error:', error);
            }
        };

        // Send heartbeat immediately on mount
        sendHeartbeat();

        // Then send every 15 seconds (TTL is 30 seconds, so margin of 15 seconds)
        const heartbeatInterval = setInterval(sendHeartbeat, 15 * 1000);

        // Cleanup on unmount
        return () => clearInterval(heartbeatInterval);
    }, [isAuthenticated, authToken]);
};

/**
 * Usage in a React component:
 *
 * function ChatApp() {
 *   const { isAuthenticated, authToken } = useAuth();
 *   useHeartbeat(isAuthenticated, authToken);
 *
 *   return (
 *     <div>
 *       {/* Your chat UI */}
 *     </div>
 *   );
 * }
 */