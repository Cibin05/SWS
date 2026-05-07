import { useState, useRef, useEffect } from "react";
import { FiFileText, FiLogOut, FiUser, FiChevronDown } from "react-icons/fi";
import { NotificationBell } from "./NotificationBell";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";

/* ── User avatar initials ─────────────────────────────────────────────────── */
const getInitials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/* ── User dropdown menu ───────────────────────────────────────────────────── */
const UserMenu = () => {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = () => {
    setOpen(false);
    logout();
    toast("Signed out successfully");
  };

  if (!user) return null;

  const initials = getInitials(user.name);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-xl px-2 py-1.5 transition hover:bg-accent"
        aria-label="User menu"
        aria-expanded={open}
      >
        {/* Avatar */}
        <div className="flex h-8 w-8 items-center justify-center rounded-full gradient-primary text-xs font-bold text-primary-foreground shadow-soft">
          {initials}
        </div>
        {/* Name — hidden on small screens */}
        <span className="hidden max-w-[120px] truncate text-sm font-medium text-foreground sm:block">
          {user.name}
        </span>
        <FiChevronDown
          className={`hidden h-3.5 w-3.5 text-muted-foreground transition-transform sm:block ${open ? "rotate-180" : ""}`}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="animate-slide-down absolute right-0 top-full z-50 mt-2 w-56 rounded-2xl border bg-popover p-1 shadow-pop">
          {/* User info header */}
          <div className="px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>

          <div className="my-1 border-t" />

          {/* Profile (placeholder) */}
          <button
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground transition hover:bg-accent"
            onClick={() => setOpen(false)}
          >
            <FiUser className="h-4 w-4 text-muted-foreground" />
            Profile
          </button>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-destructive transition hover:bg-destructive/10"
          >
            <FiLogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
};

/* ── Navbar ───────────────────────────────────────────────────────────────── */
export const Navbar = () => (
  <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-lg">
    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary text-primary-foreground shadow-elev">
          <FiFileText className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">SWS AI</p>
          <h1 className="text-base font-semibold text-foreground sm:text-lg">Document Dashboard</h1>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        <NotificationBell />
        <UserMenu />
      </div>
    </div>
  </header>
);
