import { FiInbox } from "react-icons/fi";
import { ReactNode } from "react";

export const EmptyState = ({
  title = "No documents yet",
  description = "Upload your first PDF to get started.",
  icon,
}: {
  title?: string;
  description?: string;
  icon?: ReactNode;
}) => (
  <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary">
      {icon ?? <FiInbox className="h-7 w-7" />}
    </div>
    <h3 className="text-base font-semibold text-foreground">{title}</h3>
    <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
  </div>
);
