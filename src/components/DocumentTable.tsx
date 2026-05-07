import { FiDownload, FiEye, FiFileText } from "react-icons/fi";
import { DocumentItem, formatDate, formatFileSize } from "@/data/mockData";
import { StatusBadge } from "./StatusBadge";
import { EmptyState } from "./EmptyState";
import { LoadingSkeleton } from "./LoadingSkeleton";

interface Props {
  documents: DocumentItem[];
  loading?: boolean;
}

export const DocumentTable = ({ documents, loading }: Props) => {
  if (loading) {
    return (
      <div className="overflow-hidden rounded-2xl border bg-card shadow-soft">
        <LoadingSkeleton rows={5} />
      </div>
    );
  }

  if (!documents.length) {
    return (
      <div className="overflow-hidden rounded-2xl border bg-card shadow-soft">
        <EmptyState />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-soft">
      {/* Desktop */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="px-6 py-3 font-medium">File Name</th>
              <th className="px-6 py-3 font-medium">Size</th>
              <th className="px-6 py-3 font-medium">Upload Date</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((d, i) => (
              <tr
                key={d.id}
                className={`border-b last:border-0 transition-colors hover:bg-accent/40 ${
                  i % 2 === 1 ? "bg-muted/20" : ""
                }`}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <FiFileText className="h-4 w-4" />
                    </div>
                    <span className="font-medium text-foreground">{d.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-muted-foreground">{formatFileSize(d.size)}</td>
                <td className="px-6 py-4 text-muted-foreground">{formatDate(d.uploadedAt)}</td>
                <td className="px-6 py-4"><StatusBadge status={d.status} /></td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-1">
                    <button className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-accent hover:text-primary">
                      <FiEye className="h-3.5 w-3.5" /> View
                    </button>
                    <button className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-accent hover:text-primary">
                      <FiDownload className="h-3.5 w-3.5" /> Download
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile */}
      <div className="divide-y md:hidden">
        {documents.map((d) => (
          <div key={d.id} className="p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <FiFileText className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">{d.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatFileSize(d.size)} · {formatDate(d.uploadedAt)}
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <StatusBadge status={d.status} />
                  <div className="flex gap-1">
                    <button className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-primary">
                      <FiEye className="h-4 w-4" />
                    </button>
                    <button className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-primary">
                      <FiDownload className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
