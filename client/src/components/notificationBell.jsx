import { useState, useRef, useEffect, useContext } from "react";
import { Bell } from "lucide-react";
import { TasksContext } from "../contexts/dashboardContexts";

export default function NotificationBell({notifications}) {
  console.log("notifications : " , notifications.values.items)
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Count unread notifications
//   const unreadCount = notifications.values.items.filter(n => !n.read).length;

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Mark notification as read when clicked
  const handleNotificationClick = async (notification) => {
    if (!notification.read) {
      await notifications.handles.markAsRead(notification.id);
    }
    // You can also navigate or perform other actions here
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        className="relative p-2 rounded hover:bg-accent transition-colors"
        onClick={() => setIsOpen((v) => !v)}
        aria-label="Notifications"
      >
        <Bell className="w-6 h-6" />
        {/* {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full text-xs w-4 h-4 flex items-center justify-center">
            {unreadCount}
          </span>
        )} */}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-background border border-border rounded shadow-lg z-50">
          {notifications.values.items.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">No notifications</div>
          ) : (
            notifications.values.items.map((n) => (
              <div
                key={n.id}
                onClick={() => handleNotificationClick(n)}
                className={`p-3 border-b border-border cursor-pointer hover:bg-accent/10 ${
                  !n.read ? "bg-accent/20 font-semibold" : ""
                }`}
              >
                <div className="text-sm">{n.title}</div>
                {n.description && <div className="text-xs text-muted-foreground">{n.description}</div>}
                <div className="text-[10px] text-muted-foreground mt-1">{new Date(n.created_at).toLocaleString()}</div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}