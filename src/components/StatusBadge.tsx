import { FiCheckCircle, FiClock, FiXCircle, FiUpload } from "react-icons/fi";

type Status = "pending" | "uploading" | "completed" | "failed" | "processing";

const map: Record<Status, { label: string; cls: string; Icon: React.ComponentType<{ className?: string }> }> = {
  pending:    { label: "Pending",    cls: "bg-muted text-muted-foreground",                 Icon: FiClock },
  uploading:  { label: "Uploading",  cls: "bg-primary/10 text-primary",                     Icon: FiUpload },
  processing: { label: "Processing", cls: "bg-warning/15 text-warning-foreground",          Icon: FiClock },
  completed:  { label: "Completed",  cls: "bg-success/15 text-success",                     Icon: FiCheckCircle },
  failed:     { label: "Failed",     cls: "bg-destructive/10 text-destructive",             Icon: FiXCircle },
};

export const StatusBadge = ({ status }: { status: Status }) => {
  const { label, cls, Icon } = map[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>
      <Icon className="h-3.5 w-3.5" />
      {label}
    </span>
  );
};
