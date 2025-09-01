import { useEffect } from 'react';

// Define minimal interfaces to avoid cross-package dependencies
interface NotificationStore {
  connectSSE: () => void;
  disconnectSSE: () => void;
  isConnected: boolean;
}

interface UserStore {
  user: { user_id: string } | null;
}

interface UseNotificationConnectionProps {
  notificationStore: NotificationStore;
  userStore: UserStore;
}

export const useNotificationConnection = ({ 
  notificationStore, 
  userStore 
}: UseNotificationConnectionProps) => {
  const { connectSSE, disconnectSSE, isConnected } = notificationStore;
  const { user } = userStore;

  useEffect(() => {
    if (user?.user_id && !isConnected) {
      // Connect to SSE when user is authenticated
      connectSSE();
    } else if (!user?.user_id && isConnected) {
      // Disconnect when user logs out
      disconnectSSE();
    }

    // Cleanup on unmount
    return () => {
      disconnectSSE();
    };
  }, [user?.user_id, isConnected, connectSSE, disconnectSSE]);

  return {
    isConnected,
    reconnect: connectSSE,
    disconnect: disconnectSSE
  };
};