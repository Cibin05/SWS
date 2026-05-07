import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "@/services/api";
import { getSocket } from "@/services/socket";
import { useAuth } from "@/context/AuthContext";

export type NotificationType = "success" | "error" | "info";

export interface NotificationItem {
  id: string;
  message: string;
  timestamp: string;
  type: NotificationType;
  read: boolean;
}

interface NotificationContextValue {
  notifications: NotificationItem[];
  unreadCount: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
  pushNotification: (n: Omit<NotificationItem, "id" | "timestamp" | "read">) => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

// Map backend notification shape → frontend shape
const mapNotification = (n: any): NotificationItem => ({
  id: n._id ?? n.id,
  message: n.message,
  type: n.type as NotificationType,
  timestamp: n.createdAt ?? n.timestamp ?? new Date().toISOString(),
  read: n.read ?? false,
});

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Load notifications from backend when authenticated
  useEffect(() => {
    if (!token) return;
    fetchNotifications()
      .then((res) => {
        const items: NotificationItem[] = (res.data.data ?? []).map(mapNotification);
        setNotifications(items);
      })
      .catch(() => {
        // silently fall back to empty list
      });
  }, [token]);

  // Listen for real-time notifications via Socket.IO
  useEffect(() => {
    if (!token) return;
    const socket = getSocket();

    const handleNew = (data: any) => {
      const n = mapNotification(data);
      setNotifications((prev) => [n, ...prev]);
    };

    socket.on("new-notification", handleNew);
    return () => {
      socket.off("new-notification", handleNew);
    };
  }, [token]);

  const pushNotification = useCallback(
    (n: { message: string; type: NotificationType }) => {
      setNotifications((prev) => [
        {
          id: `local-${Date.now()}`,
          message: n.message,
          type: n.type,
          timestamp: new Date().toISOString(),
          read: false,
        },
        ...prev,
      ]);
    },
    [],
  );

  const markRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
    if (token) markNotificationRead(id).catch(() => {});
  }, [token]);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (token) markAllNotificationsRead().catch(() => {});
  }, [token]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const value = useMemo(
    () => ({ notifications, unreadCount, markRead, markAllRead, pushNotification }),
    [notifications, unreadCount, markRead, markAllRead, pushNotification],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
};
