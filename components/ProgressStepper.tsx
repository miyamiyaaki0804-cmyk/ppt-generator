"use client";

import { GenerateStep } from "@/lib/types";

const STEPS_EN = [
  { key: "uploading", label: "Uploading" },
  { key: "ai", label: "AI Processing" },
  { key: "pptx", label: "Building PPTX" },
  { key: "done", label: "Done!" },
];

const STEPS_JA = [
  { key: "uploading", label: "アップロード中" },
  { key: "ai", label: "AI処理中" },
  { key: "pptx", label: "PPTX生成中" },
  { key: "done", label: "完了！" },
];

const ORDER: GenerateStep[] = ["uploading", "ai", "pptx", "done"];

interface Props {
  step: GenerateStep;
  lang: "en" | "ja";
}

export default function ProgressStepper({ step, lang }: Props) {
  const steps = lang === "ja" ? STEPS_JA : STEPS_EN;
  const currentIdx = ORDER.indexOf(step);

  return (
    <div className="flex items-center justify-center gap-0 mt-6">
      {steps.map((s, i) => {
        const stepIdx = ORDER.indexOf(s.key as GenerateStep);
        const isDone = currentIdx > stepIdx;
        const isActive = currentIdx === stepIdx;

        return (
          <div key={s.key} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                  isDone
                    ? "bg-emerald-500 text-white"
                    : isActive
                    ? "bg-indigo-500 text-white ring-4 ring-indigo-500/30"
                    : "bg-slate-700 text-slate-500"
                }`}
              >
                {isDone ? "✓" : i + 1}
              </div>
              <span
                className={`text-xs mt-1 font-medium transition-colors ${
                  isDone ? "text-emerald-400" : isActive ? "text-indigo-400" : "text-slate-600"
                }`}
              >
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`w-16 h-0.5 mx-1 mb-4 transition-colors duration-300 ${
                  isDone ? "bg-emerald-500" : "bg-slate-700"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
