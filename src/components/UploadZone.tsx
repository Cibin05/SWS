import { useCallback, useRef, useState } from "react";
import { FiUploadCloud } from "react-icons/fi";
import { useUploads } from "@/context/UploadContext";

export const UploadZone = () => {
  const { addFiles } = useUploads();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const files = Array.from(e.dataTransfer.files);
      if (files.length) addFiles(files);
    },
    [addFiles],
  );

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      onClick={() => inputRef.current?.click()}
      className={`group relative cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-300
        ${dragOver
          ? "border-primary bg-primary/5 shadow-glow scale-[1.01]"
          : "border-border bg-card hover:border-primary/50 hover:bg-accent/40"}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) addFiles(files);
          e.target.value = "";
        }}
      />
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary text-primary-foreground shadow-elev transition-transform duration-300 group-hover:-translate-y-1">
        <FiUploadCloud className="h-8 w-8" />
      </div>
      <h3 className="mt-5 text-lg font-semibold text-foreground">Drag &amp; Drop PDF files here</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        or <span className="font-medium text-primary">browse files</span> from your device
      </p>
      <p className="mt-3 text-xs text-muted-foreground">PDF only · Single or bulk upload supported</p>
    </div>
  );
};
