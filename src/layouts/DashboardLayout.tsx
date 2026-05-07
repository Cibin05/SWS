import { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import { Navbar } from "@/components/Navbar";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AuthProvider } from "@/context/AuthContext";
import { UploadProvider } from "@/context/UploadContext";
import { NotificationProvider } from "@/context/NotificationContext";

export const DashboardLayout = ({ children }: { children: ReactNode }) => (
  // AuthProvider must be outermost so ProtectedRoute and all contexts can call useAuth()
  <AuthProvider>
    <ProtectedRoute>
      <NotificationProvider>
        <UploadProvider>
          <div className="min-h-screen gradient-subtle">
            <Navbar />
            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
              {children}
            </main>
          </div>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "var(--popover)",
                color: "var(--popover-foreground)",
                border: "1px solid var(--border)",
                borderRadius: "0.875rem",
                boxShadow: "var(--shadow-md)",
                fontFamily: "Livvic, system-ui, sans-serif",
                fontSize: "0.875rem",
              },
            }}
          />
        </UploadProvider>
      </NotificationProvider>
    </ProtectedRoute>
  </AuthProvider>
);
