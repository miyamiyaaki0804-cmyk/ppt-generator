"use client";

import { useRef, useState, DragEvent } from "react";

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const EXT_LABELS: Record<string, string> = {
  jpg: "IMG",
  jpeg: "IMG",
  png: "IMG",
  pdf: "PDF",
  docx: "DOC",
};

const EXT_COLORS: Record<string, string> = {
  jpg: "bg-emerald-800 text-emerald-200",
  jpeg: "bg-emerald-800 text-emerald-200",
  png: "bg-emerald-800 text-emerald-200",
  pdf: "bg-red-900 text-red-200",
  docx: "bg-blue-900 text-blue-200",
};

interface Props {
  files: File[];
  onAdd: (files: File[]) => void;
  onRemove: (name: string) => void;
  lang: "en" | "ja";
}

export default function FileDropZone({ files, onAdd, onRemove, lang }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (raw: FileList | null) => {
    if (!raw) return;
    const valid = Array.from(raw).filter((f) => ALLOWED_TYPES.includes(f.type));
    if (valid.length) onAdd(valid);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const ext = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
          dragging
            ? "border-indigo-400 bg-indigo-950/40"
            : "border-slate-600 bg-slate-800/50 hover:border-indigo-500 hover:bg-slate-800"
        }`}
      >
        <div className="text-3xl mb-2">📎</div>
        <p className="text-sm text-slate-300 font-medium">
          {lang === "ja"
            ? "ファイルをドラッグ＆ドロップ、またはクリックして選択"
            : "Drag & drop files here, or click to browse"}
        </p>
        <p className="text-xs text-slate-500 mt-1">
          JPG · PNG · PDF · DOCX
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.pdf,.docx"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {files.map((f) => {
            const e = ext(f.name);
            return (
              <div
                key={f.name}
                className="flex items-center gap-1.5 bg-slate-700 rounded-full px-3 py-1 text-sm text-slate-200 max-w-xs"
              >
                <span
                  className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                    EXT_COLORS[e] ?? "bg-slate-600 text-slate-300"
                  }`}
                >
                  {EXT_LABELS[e] ?? "FILE"}
                </span>
                <span className="truncate max-w-[160px]">{f.name}</span>
                <button
                  type="button"
                  onClick={() => onRemove(f.name)}
                  className="text-slate-400 hover:text-red-400 ml-1 leading-none"
                  aria-label="Remove file"
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
