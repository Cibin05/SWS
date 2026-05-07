import { FiFileText, FiX } from "react-icons/fi";
import { ProgressBar } from "./ProgressBar";
import { StatusBadge } from "./StatusBadge";
import { UploadItem, useUploads } from "@/context/UploadContext";
import { formatFileSize } from "@/data/mockData";

export const UploadCard = ({ item, compact = false }: { item: UploadItem; compact?: boolean }) => {
  const { removeUpload } = useUploads();
  const variant = item.status === "failed" ? "destructive" : item.status === "completed" ? "success" : "primary";

  if (compact) {
    return (
      <div className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2 shadow-soft animate-fade-in">
        <FiFileText className="h-4 w-4 text-primary" />
        <span className="flex-1 truncate text-sm font-medium">{item.name}</span>
        <span className="text-xs text-muted-foreground">{Math.round(item.progress)}%</span>
        <div className="w-24"><ProgressBar value={item.progress} variant={variant} /></div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border bg-card p-4 shadow-soft transition-all duration-200 hover:shadow-elev animate-fade-in">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
          <FiFileText className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{item.name}</p>
              <p className="text-xs text-muted-foreground">{formatFileSize(item.size)}</p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={item.status} />
              <button
                onClick={() => removeUpload(item.id)}
                className="rounded-lg p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                aria-label="Remove"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex-1"><ProgressBar value={item.progress} variant={variant} /></div>
            <span className="w-10 text-right text-xs font-medium tabular-nums text-muted-foreground">
              {Math.round(item.progress)}%
            </span>
          </div>
          {item.error && <p className="mt-2 text-xs text-destructive">{item.error}</p>}
        </div>
      </div>
    </div>
  );
};
