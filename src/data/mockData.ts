export type DocStatus = "completed" | "processing" | "failed";

export interface DocumentItem {
  id: string;
  name: string;
  size: number;
  uploadedAt: string;
  status: DocStatus;
}

export const mockDocuments: DocumentItem[] = [
  { id: "d1", name: "Q4-Financial-Report.pdf", size: 2_450_000, uploadedAt: "2026-05-05T10:30:00Z", status: "completed" },
  { id: "d2", name: "Vendor-Agreement-2026.pdf", size: 890_000, uploadedAt: "2026-05-04T16:12:00Z", status: "completed" },
  { id: "d3", name: "Compliance-Audit.pdf", size: 5_120_000, uploadedAt: "2026-05-03T09:05:00Z", status: "processing" },
  { id: "d4", name: "Employee-Handbook-v3.pdf", size: 1_780_000, uploadedAt: "2026-05-01T14:48:00Z", status: "completed" },
  { id: "d5", name: "Acquisition-Proposal.pdf", size: 3_300_000, uploadedAt: "2026-04-29T11:22:00Z", status: "failed" },
];

export type NotificationType = "success" | "error" | "info";
export interface NotificationItem {
  id: string;
  message: string;
  timestamp: string;
  type: NotificationType;
  read: boolean;
}

export const mockNotifications: NotificationItem[] = [
  { id: "n1", message: "Q4-Financial-Report.pdf processed successfully", timestamp: "2026-05-07T09:14:00Z", type: "success", read: false },
  { id: "n2", message: "Bulk upload of 12 files completed", timestamp: "2026-05-06T18:02:00Z", type: "success", read: false },
  { id: "n3", message: "Acquisition-Proposal.pdf failed OCR extraction", timestamp: "2026-05-06T12:40:00Z", type: "error", read: false },
  { id: "n4", message: "New AI summarization model is available", timestamp: "2026-05-05T08:00:00Z", type: "info", read: true },
];

export const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const formatDate = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
};
