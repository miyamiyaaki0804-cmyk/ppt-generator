"use client";

interface Props {
  urls: string[];
  onAdd: () => void;
  onRemove: (i: number) => void;
  onChange: (i: number, v: string) => void;
  lang: "en" | "ja";
}

export default function ReferenceUrlInput({ urls, onAdd, onRemove, onChange, lang }: Props) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-2">
        {lang === "ja" ? "参考URL（任意）" : "Reference URLs (optional)"}
      </label>
      <div className="space-y-2">
        {urls.map((url, i) => (
          <div key={i} className="flex gap-2">
            <input
              type="url"
              value={url}
              onChange={(e) => onChange(i, e.target.value)}
              placeholder={lang === "ja" ? "https://example.com" : "https://example.com"}
              className="flex-1 bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            {urls.length > 1 && (
              <button
                type="button"
                onClick={() => onRemove(i)}
                className="px-3 py-2 text-slate-400 hover:text-red-400 bg-slate-800 border border-slate-600 rounded-lg text-sm transition-colors"
                aria-label="Remove URL"
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={onAdd}
        className="mt-2 text-sm text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
      >
        <span className="text-lg leading-none">＋</span>
        {lang === "ja" ? "URLを追加" : "Add URL"}
      </button>
    </div>
  );
}
