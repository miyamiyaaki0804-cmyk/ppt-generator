import Link from "next/link";

const features = [
  {
    icon: "🤖",
    title: "AI-Powered Content",
    desc: "Gemini AI generates structured, professional slide content from your input.",
  },
  {
    icon: "📄",
    title: "Multi-Format Input",
    desc: "Upload PDFs, Word docs, and images alongside your text to enrich the presentation.",
  },
  {
    icon: "📑",
    title: "Auto Table of Contents",
    desc: "Automatically generates a TOC slide and References slide for every presentation.",
  },
  {
    icon: "🌐",
    title: "EN / JA Support",
    desc: "Toggle between English and Japanese output with a single click.",
  },
  {
    icon: "🎨",
    title: "Professional Design",
    desc: "Dark-themed, polished slide layouts ready to present — no extra editing needed.",
  },
  {
    icon: "⚡",
    title: "Instant Download",
    desc: "Get your .pptx file in seconds, compatible with PowerPoint, Keynote, and Google Slides.",
  },
];

const steps = [
  { n: "1", en: "Enter topic & details", ja: "トピックを入力" },
  { n: "2", en: "Upload files (optional)", ja: "ファイルをアップロード" },
  { n: "3", en: "AI generates slides", ja: "AIがスライド生成" },
  { n: "4", en: "Download .pptx", ja: ".pptxをダウンロード" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/60 via-slate-950 to-slate-950 pointer-events-none" />
        <div className="relative max-w-4xl mx-auto px-6 py-24 text-center">
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 rounded-full px-4 py-1.5 text-sm text-indigo-400 font-medium mb-6">
            <span>✨</span>
            <span>Powered by Google Gemini AI</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
            <span className="text-white">英語プレゼン資料を</span>
            <br />
            <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
              AIが自動生成
            </span>
          </h1>

          <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            トピックや資料を入力するだけで、目次・本文・参考資料スライドを含む
            プロフェッショナルな PowerPoint ファイルを秒速で生成します。
            <br />
            <span className="text-slate-500 text-sm">
              Generate polished English (or Japanese) presentations instantly with Gemini AI.
            </span>
          </p>

          <Link
            href="/generate"
            className="inline-block px-10 py-4 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-bold text-lg text-white shadow-xl shadow-indigo-900/40 transition-all duration-200 hover:scale-105 active:scale-95"
          >
            今すぐ作成する →
          </Link>

          <p className="text-sm text-slate-600 mt-4">No sign-up required · Free to use</p>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold text-center text-white mb-10">Features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {features.map((f) => (
            <div
              key={f.title}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-indigo-800 transition-colors"
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-3xl mx-auto px-6 py-12 text-center">
        <h2 className="text-2xl font-bold text-white mb-10">How it works</h2>
        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          {steps.map((step, i) => (
            <div key={step.n} className="flex items-center gap-4">
              <div className="flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-xl text-white mb-2 shadow-lg shadow-indigo-900/30">
                  {step.n}
                </div>
                <p className="text-sm text-slate-300 font-medium">{step.en}</p>
                <p className="text-xs text-slate-600">{step.ja}</p>
              </div>
              {i < steps.length - 1 && (
                <span className="text-slate-700 text-2xl hidden md:block">→</span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-2xl mx-auto px-6 py-16 text-center">
        <div className="bg-gradient-to-br from-indigo-900/40 to-slate-900 border border-indigo-800/50 rounded-3xl p-10">
          <h2 className="text-3xl font-bold text-white mb-3">Ready to present?</h2>
          <p className="text-slate-400 mb-8">Start generating your presentation in under 30 seconds.</p>
          <Link
            href="/generate"
            className="inline-block px-10 py-4 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-bold text-lg text-white shadow-xl shadow-indigo-900/30 transition-all duration-200 hover:scale-105"
          >
            Get Started →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 text-center py-6 text-sm text-slate-600">
        Built with Next.js · Gemini AI · pptxgenjs · Deployed on Vercel
      </footer>
    </div>
  );
}
