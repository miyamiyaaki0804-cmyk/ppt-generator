"use client";

import { useGenerateForm } from "@/hooks/useGenerateForm";
import LanguageToggle from "@/components/LanguageToggle";
import FileDropZone from "@/components/FileDropZone";
import SlideCountSlider from "@/components/SlideCountSlider";
import ReferenceUrlInput from "@/components/ReferenceUrlInput";
import ProgressStepper from "@/components/ProgressStepper";
import Link from "next/link";

export default function GeneratePage() {
  const {
    state,
    setField,
    addRefUrl,
    removeRefUrl,
    setRefUrl,
    addFiles,
    removeFile,
    reset,
    submit,
  } = useGenerateForm();

  const lang = state.language;
  const isRunning = ["uploading", "ai", "pptx"].includes(state.step);

  const labels = {
    title: lang === "ja" ? "プレゼン資料ジェネレーター" : "Presentation Generator",
    topicLabel: lang === "ja" ? "プレゼンのトピック *" : "Presentation Topic *",
    topicPlaceholder:
      lang === "ja"
        ? "例: AIの医療分野への応用"
        : "e.g. Applications of AI in Healthcare",
    detailsLabel: lang === "ja" ? "詳細・メモ（任意）" : "Details / Notes (optional)",
    detailsPlaceholder:
      lang === "ja"
        ? "伝えたい内容、強調したいポイント、背景情報など..."
        : "Key points, background info, audience context...",
    filesLabel: lang === "ja" ? "参考ファイル（任意）" : "Supporting Files (optional)",
    generate: lang === "ja" ? "資料を生成する →" : "Generate Presentation →",
    generating: lang === "ja" ? "生成中..." : "Generating...",
    download: lang === "ja" ? "📥 PowerPoint をダウンロード" : "📥 Download PowerPoint",
    another: lang === "ja" ? "もう一度作成する" : "Create Another",
    error: lang === "ja" ? "エラーが発生しました" : "An error occurred",
    backHome: lang === "ja" ? "← ホームへ" : "← Back to Home",
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="text-slate-400 hover:text-white text-sm transition-colors">
            {labels.backHome}
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold text-white">🎨 {labels.title}</span>
            <LanguageToggle
              value={lang}
              onChange={(v) => setField("language", v)}
            />
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Topic */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            {labels.topicLabel}
          </label>
          <input
            type="text"
            value={state.topic}
            onChange={(e) => setField("topic", e.target.value)}
            placeholder={labels.topicPlaceholder}
            disabled={isRunning}
            className="w-full bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-all text-base disabled:opacity-50"
          />
        </div>

        {/* Details */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            {labels.detailsLabel}
          </label>
          <textarea
            value={state.details}
            onChange={(e) => setField("details", e.target.value)}
            placeholder={labels.detailsPlaceholder}
            rows={4}
            disabled={isRunning}
            className="w-full bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-all text-sm resize-none disabled:opacity-50"
          />
        </div>

        {/* Files */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            {labels.filesLabel}
          </label>
          <FileDropZone
            files={state.files}
            onAdd={addFiles}
            onRemove={removeFile}
            lang={lang}
          />
        </div>

        {/* Slide count */}
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
          <SlideCountSlider
            value={state.numSlides}
            onChange={(v) => setField("numSlides", v)}
            lang={lang}
          />
        </div>

        {/* Reference URLs */}
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
          <ReferenceUrlInput
            urls={state.referenceUrls}
            onAdd={addRefUrl}
            onRemove={removeRefUrl}
            onChange={setRefUrl}
            lang={lang}
          />
        </div>

        {/* Generate Button */}
        <button
          type="button"
          onClick={submit}
          disabled={isRunning || !state.topic.trim()}
          className="w-full py-4 rounded-xl font-bold text-lg bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-indigo-900/30"
        >
          {isRunning ? labels.generating : labels.generate}
        </button>

        {/* Progress */}
        {isRunning && (
          <ProgressStepper step={state.step} lang={lang} />
        )}

        {/* Error */}
        {state.step === "error" && state.error && (
          <div className="bg-red-950/60 border border-red-700 rounded-xl p-4 text-red-300">
            <p className="font-semibold text-red-200 mb-1">{labels.error}</p>
            <p className="text-sm">{state.error}</p>
          </div>
        )}

        {/* Success */}
        {state.step === "done" && state.downloadUrl && (
          <div className="bg-emerald-950/50 border border-emerald-700 rounded-xl p-6 text-center space-y-4">
            <div className="text-5xl">🎉</div>
            <p className="text-emerald-300 font-semibold text-lg">
              {lang === "ja" ? "資料の生成が完了しました！" : "Presentation generated successfully!"}
            </p>
            <a
              href={state.downloadUrl}
              download={state.downloadFilename}
              className="inline-block px-8 py-3 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold text-white transition-colors shadow-lg shadow-emerald-900/30"
            >
              {labels.download}
            </a>
            <div>
              <button
                type="button"
                onClick={reset}
                className="text-sm text-slate-400 hover:text-slate-200 transition-colors"
              >
                {labels.another}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
