import { FiChevronDown, FiChevronUp, FiTrash2 } from "react-icons/fi";
import { useUploads } from "@/context/UploadContext";
import { UploadCard } from "./UploadCard";

export const UploadQueue = () => {
  const { uploads, minimized, toggleMinimized, clearCompleted } = useUploads();
  if (!uploads.length) return null;

  const active = uploads.filter((u) => u.status === "uploading" || u.status === "pending").length;

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-soft animate-fade-in">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Upload Queue</h3>
          <p className="text-xs text-muted-foreground">
            {active > 0 ? `${active} active · ${uploads.length} total` : `${uploads.length} files`}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={clearCompleted}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <FiTrash2 className="h-3.5 w-3.5" /> Clear done
          </button>
          <button
            onClick={toggleMinimized}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-primary transition hover:bg-accent"
          >
            {minimized ? <FiChevronDown className="h-3.5 w-3.5" /> : <FiChevronUp className="h-3.5 w-3.5" />}
            {minimized ? "Expand" : "Minimize"}
          </button>
        </div>
      </header>

      <div className={`space-y-2 ${minimized ? "" : "sm:grid sm:grid-cols-2 sm:gap-3 sm:space-y-0"}`}>
        {uploads.map((u) => (
          <UploadCard key={u.id} item={u} compact={minimized} />
        ))}
      </div>
    </section>
  );
};
