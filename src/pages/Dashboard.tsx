import { useEffect, useState, useCallback } from "react";
import { FiFileText, FiCheckCircle, FiClock, FiAlertCircle } from "react-icons/fi";
import { UploadZone } from "@/components/UploadZone";
import { UploadQueue } from "@/components/UploadQueue";
import { DocumentTable } from "@/components/DocumentTable";
import { fetchDocuments } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { getSocket } from "@/services/socket";
import { DocumentItem } from "@/data/mockData";

const StatCard = ({
  label, value, Icon, tone,
}: { label: string; value: string | number; Icon: React.ComponentType<{ className?: string }>; tone: string }) => (
  <div className="rounded-2xl border bg-card p-5 shadow-soft transition hover:shadow-elev">
    <div className="flex items-center justify-between">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
      <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
        <Icon className="h-4 w-4" />
      </div>
    </div>
    <p className="mt-3 text-2xl font-semibold text-foreground">{value}</p>
  </div>
);

// Map backend document shape → frontend DocumentItem shape
const mapDocument = (d: any): DocumentItem => ({
  id: d._id ?? d.id,
  name: d.originalname ?? d.filename ?? d.name,
  size: d.filesize ?? d.size ?? 0,
  uploadedAt: d.uploadDate ?? d.createdAt ?? new Date().toISOString(),
  // treat pending/uploading as "processing" for display
  status: (
    d.status === "pending" || d.status === "uploading"
      ? "processing"
      : d.status
  ) as DocumentItem["status"],
});

export const Dashboard = () => {
  const { token, user } = useAuth();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDocuments = useCallback(() => {
    if (!token) {
      // Not authenticated — show empty list, not mock data
      setDocuments([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    fetchDocuments()
      .then((res) => {
        const items: DocumentItem[] = (res.data.data ?? []).map(mapDocument);
        setDocuments(items);
      })
      .catch(() => {
        setDocuments([]);
      })
      .finally(() => setLoading(false));
  }, [token]);

  // Load on mount and whenever auth changes
  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  // Refresh list when a bulk upload finishes processing
  useEffect(() => {
    if (!token) return;
    const socket = getSocket();
    socket.on("bulk-upload-complete", loadDocuments);
    return () => { socket.off("bulk-upload-complete", loadDocuments); };
  }, [token, loadDocuments]);

  const completed  = documents.filter((d) => d.status === "completed").length;
  const processing = documents.filter((d) => d.status === "processing").length;
  const failed     = documents.filter((d) => d.status === "failed").length;

  return (
    <div className="space-y-8">
      <section className="animate-fade-in">
        <p className="text-sm font-medium text-primary">Welcome back{user ? `, ${user.name}` : ""}</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Manage your documents intelligently
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload, process and analyze PDFs with AI-powered insights.
        </p>
      </section>

      {/* Stats — only show real counts, no mock numbers */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Files"  value={documents.length} Icon={FiFileText}    tone="bg-primary/10 text-primary" />
        <StatCard label="Completed"    value={completed}        Icon={FiCheckCircle} tone="bg-success/15 text-success" />
        <StatCard label="Processing"   value={processing}       Icon={FiClock}       tone="bg-warning/15 text-warning-foreground" />
        <StatCard label="Failed"       value={failed}           Icon={FiAlertCircle} tone="bg-destructive/10 text-destructive" />
      </section>

      <section className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3"><UploadZone /></div>
        <div className="lg:col-span-2"><UploadQueue /></div>
      </section>

      <section className="space-y-3">
        <div className="flex items-end justify-between">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Documents</h3>
            <p className="text-xs text-muted-foreground">
              {token ? `${documents.length} file${documents.length !== 1 ? "s" : ""} uploaded` : "Login to see your documents"}
            </p>
          </div>
        </div>
        <DocumentTable documents={documents} loading={loading} />
      </section>
    </div>
  );
};
