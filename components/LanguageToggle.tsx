"use client";

import { Language } from "@/lib/types";

interface Props {
  value: Language;
  onChange: (v: Language) => void;
}

export default function LanguageToggle({ value, onChange }: Props) {
  return (
    <div className="flex items-center gap-1 rounded-full bg-slate-800 p-1 border border-slate-700">
      <button
        type="button"
        onClick={() => onChange("en")}
        className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 ${
          value === "en"
            ? "bg-indigo-500 text-white shadow"
            : "text-slate-400 hover:text-white"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => onChange("ja")}
        className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 ${
          value === "ja"
            ? "bg-indigo-500 text-white shadow"
            : "text-slate-400 hover:text-white"
        }`}
      >
        JA
      </button>
    </div>
  );
}
