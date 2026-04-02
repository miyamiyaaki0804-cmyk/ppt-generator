"use client";

interface Props {
  value: number;
  onChange: (v: number) => void;
  lang: "en" | "ja";
}

export default function SlideCountSlider({ value, onChange, lang }: Props) {
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <label className="text-sm font-medium text-slate-300">
          {lang === "ja" ? "スライド枚数" : "Number of Slides"}
        </label>
        <span className="text-indigo-400 font-bold text-sm">
          {value} {lang === "ja" ? "枚" : "slides"}
        </span>
      </div>
      <input
        type="range"
        min={5}
        max={20}
        step={1}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value, 10))}
        className="w-full h-2 rounded-lg appearance-none bg-slate-700 accent-indigo-500 cursor-pointer"
      />
      <div className="flex justify-between text-xs text-slate-500 mt-1">
        <span>5</span>
        <span>20</span>
      </div>
    </div>
  );
}
