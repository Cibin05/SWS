import { FiCheckCircle, FiInfo, FiAlertCircle, FiCheck } from "react-icons/fi";
import { useNotifications } from "@/context/NotificationContext";
import { NotificationType } from "@/data/mockData";

const iconFor = (t: NotificationType) =>
  t === "success" ? <FiCheckCircle className="h-4 w-4 text-success" /> :
  t === "error"   ? <FiAlertCircle className="h-4 w-4 text-destructive" /> :
                    <FiInfo className="h-4 w-4 text-primary" />;

const timeAgo = (iso: string) => {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

export const NotificationPanel = ({ onClose }: { onClose: () => void }) => {
  const { notifications, markRead, markAllRead, unreadCount } = useNotifications();

  return (
    <div className="absolute right-0 top-12 z-50 w-[22rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border bg-popover shadow-pop animate-slide-down">
      <header className="flex items-center justify-between border-b px-4 py-3">
        <div>
          <h4 className="text-sm font-semibold text-foreground">Notifications</h4>
          <p className="text-xs text-muted-foreground">{unreadCount} unread</p>
        </div>
        <button
          onClick={markAllRead}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-primary transition hover:bg-accent"
        >
          <FiCheck className="h-3.5 w-3.5" /> Mark all read
        </button>
      </header>
      <ul className="max-h-96 divide-y overflow-auto">
        {notifications.length === 0 && (
          <li className="px-4 py-8 text-center text-sm text-muted-foreground">No notifications</li>
        )}
        {notifications.map((n) => (
          <li
            key={n.id}
            onClick={() => markRead(n.id)}
            className={`group cursor-pointer px-4 py-3 transition hover:bg-accent/50 ${!n.read ? "bg-primary/[0.04]" : ""}`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5">{iconFor(n.type)}</div>
              <div className="min-w-0 flex-1">
                <p className={`text-sm ${!n.read ? "font-medium text-foreground" : "text-muted-foreground"}`}>
                  {n.message}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{timeAgo(n.timestamp)}</p>
              </div>
              {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />}
            </div>
          </li>
        ))}
      </ul>
      <footer className="border-t bg-muted/30 px-4 py-2 text-right">
        <button onClick={onClose} className="text-xs font-medium text-muted-foreground hover:text-foreground">
          Close
        </button>
      </footer>
    </div>
  );
};
