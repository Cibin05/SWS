interface Props {
  value: number;
  variant?: "primary" | "success" | "destructive";
}

export const ProgressBar = ({ value, variant = "primary" }: Props) => {
  const color =
    variant === "success" ? "bg-success" : variant === "destructive" ? "bg-destructive" : "bg-gradient-to-r from-primary to-primary-glow";
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
      <div
        className={`h-full ${color} transition-all duration-300 ease-out`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
};
