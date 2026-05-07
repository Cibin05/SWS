import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import toast from "react-hot-toast";
import { uploadDocuments } from "@/services/api";
import { getSocket } from "@/services/socket";
import { useAuth } from "@/context/AuthContext";

export type UploadStatus = "pending" | "uploading" | "processing" | "completed" | "failed";

export interface UploadItem {
  id: string;           // local temp id (before backend assigns _id)
  documentId?: string;  // backend MongoDB _id once created
  file: File;
  name: string;
  size: number;
  progress: number;
  status: UploadStatus;
  error?: string;
}

interface UploadContextValue {
  uploads: UploadItem[];
  minimized: boolean;
  toggleMinimized: () => void;
  addFiles: (files: File[]) => void;
  removeUpload: (id: string) => void;
  clearCompleted: () => void;
}

const UploadContext = createContext<UploadContextValue | null>(null);

export const UploadProvider = ({ children }: { children: ReactNode }) => {
  const { token } = useAuth();
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [minimized, setMinimized] = useState(false);

  // Listen for real-time progress events from backend
  useEffect(() => {
    if (!token) return;
    const socket = getSocket();

    const handleProgress = (data: {
      documentId: string;
      status: UploadStatus;
      progress: number;
    }) => {
      setUploads((prev) =>
        prev.map((u) =>
          u.documentId === data.documentId
            ? { ...u, status: data.status, progress: data.progress }
            : u,
        ),
      );
    };

    socket.on("upload-progress", handleProgress);
    return () => {
      socket.off("upload-progress", handleProgress);
    };
  }, [token]);

  const addFiles = useCallback(
    (files: File[]) => {
      const valid: File[] = [];
      files.forEach((f) => {
        if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
          toast.error(`${f.name} is not a PDF`);
        } else {
          valid.push(f);
        }
      });
      if (!valid.length) return;

      // Create local pending items immediately for instant UI feedback
      const newItems: UploadItem[] = valid.map((file) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        name: file.name,
        size: file.size,
        progress: 0,
        status: "pending",
      }));

      setUploads((prev) => [...newItems, ...prev]);

      if (valid.length > 3) {
        toast.success(`Uploading ${valid.length} files in background`);
        setMinimized(true);
      } else if (valid.length === 1) {
        toast(`Uploading ${valid[0].name}`);
      } else {
        toast(`Uploading ${valid.length} files`);
      }

      if (!token) {
        // No auth — warn user and simulate locally so UI still works visually
        toast.error("Please log in to upload files to the server");
        newItems.forEach((item) => simulateLocal(item.id, setUploads));
        return;
      }

      // Upload to backend
      uploadDocuments(valid, (networkProgress) => {
        // Update all pending items with network-level progress
        newItems.forEach(({ id }) => {
          setUploads((prev) =>
            prev.map((u) =>
              u.id === id && u.status === "pending"
                ? { ...u, progress: Math.min(networkProgress, 15), status: "uploading" }
                : u,
            ),
          );
        });
      })
        .then((res) => {
          const created: { _id: string; originalname: string }[] = res.data.data ?? [];
          // Map backend document IDs back to local items by filename
          setUploads((prev) =>
            prev.map((u) => {
              const match = created.find((d) => d.originalname === u.name);
              return match ? { ...u, documentId: match._id } : u;
            }),
          );
        })
        .catch(() => {
          // Mark all as failed if the request itself failed
          newItems.forEach(({ id }) => {
            setUploads((prev) =>
              prev.map((u) =>
                u.id === id ? { ...u, status: "failed", error: "Upload failed" } : u,
              ),
            );
          });
          toast.error("Upload failed. Please try again.");
        });
    },
    [token],
  );

  const removeUpload = useCallback((id: string) => {
    setUploads((prev) => prev.filter((u) => u.id !== id));
  }, []);

  const clearCompleted = useCallback(() => {
    setUploads((prev) => prev.filter((u) => u.status !== "completed"));
  }, []);

  const value = useMemo(
    () => ({
      uploads,
      minimized,
      toggleMinimized: () => setMinimized((m) => !m),
      addFiles,
      removeUpload,
      clearCompleted,
    }),
    [uploads, minimized, addFiles, removeUpload, clearCompleted],
  );

  return <UploadContext.Provider value={value}>{children}</UploadContext.Provider>;
};

export const useUploads = () => {
  const ctx = useContext(UploadContext);
  if (!ctx) throw new Error("useUploads must be used within UploadProvider");
  return ctx;
};

// ── Fallback local simulation (used when not authenticated) ───────────────────
const simulateLocal = (
  id: string,
  setUploads: React.Dispatch<React.SetStateAction<UploadItem[]>>,
) => {
  setUploads((prev) => prev.map((u) => (u.id === id ? { ...u, status: "uploading" } : u)));
  let progress = 0;
  const tick = () => {
    progress += Math.random() * 18 + 6;
    if (progress >= 100) {
      progress = 100;
      const fail = Math.random() < 0.05;
      setUploads((prev) =>
        prev.map((u) =>
          u.id === id
            ? {
                ...u,
                progress: 100,
                status: fail ? "failed" : "completed",
                error: fail ? "Server error" : undefined,
              }
            : u,
        ),
      );
      return;
    }
    setUploads((prev) => prev.map((u) => (u.id === id ? { ...u, progress } : u)));
    setTimeout(tick, 250 + Math.random() * 250);
  };
  setTimeout(tick, 200);
};
