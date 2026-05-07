import axios from "axios";

// ── Axios instance ────────────────────────────────────────────────────────────
export const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

// Attach JWT token from localStorage on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Auth ──────────────────────────────────────────────────────────────────────
export const registerUser = (data: { name: string; email: string; password: string }) =>
  api.post("/auth/register", data);

export const loginUser = (data: { email: string; password: string }) =>
  api.post("/auth/login", data);

// ── Upload ────────────────────────────────────────────────────────────────────
export const uploadDocuments = (files: File[], onProgress?: (p: number) => void) => {
  const form = new FormData();
  files.forEach((f) => form.append("documents", f));
  return api.post("/upload", form, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (e) => {
      if (e.total && onProgress) onProgress(Math.round((e.loaded * 100) / e.total));
    },
  });
};

export const uploadSingleDocument = (file: File, onProgress?: (p: number) => void) => {
  const form = new FormData();
  form.append("document", file);
  return api.post("/upload/single", form, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (e) => {
      if (e.total && onProgress) onProgress(Math.round((e.loaded * 100) / e.total));
    },
  });
};

// ── Documents ─────────────────────────────────────────────────────────────────
export const fetchDocuments = (params?: { status?: string; page?: number; limit?: number }) =>
  api.get("/documents", { params });

export const fetchDocumentById = (id: string) => api.get(`/documents/${id}`);

export const deleteDocument = (id: string) => api.delete(`/documents/${id}`);

export const fetchDocumentStats = () => api.get("/documents/stats");

// ── Notifications ─────────────────────────────────────────────────────────────
export const fetchNotifications = () => api.get("/notifications");

export const markNotificationRead = (id: string) =>
  api.patch(`/notifications/${id}/read`);

export const markAllNotificationsRead = () => api.patch("/notifications/read-all");

export const deleteNotification = (id: string) => api.delete(`/notifications/${id}`);
