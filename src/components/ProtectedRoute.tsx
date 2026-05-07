import { ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { AuthPage } from "@/pages/AuthPage";
import { Toaster } from "react-hot-toast";

/**
 * Wraps any page — shows the AuthPage if the user is not logged in,
 * renders children once authenticated.
 * Also handles the initial loading state while the session is being restored.
 */
export const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { token, isLoading } = useAuth();

  // While restoring session from localStorage, show a minimal spinner
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center gradient-subtle">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading…</p>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <>
        <AuthPage />
        {/* Toaster here so auth toasts work before DashboardLayout mounts */}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "var(--popover)",
              color: "var(--popover-foreground)",
              border: "1px solid var(--border)",
              borderRadius: "0.875rem",
              fontFamily: "Livvic, system-ui, sans-serif",
              fontSize: "0.875rem",
            },
          }}
        />
      </>
    );
  }

  return <>{children}</>;
};
