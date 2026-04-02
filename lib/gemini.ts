import { GoogleGenerativeAI } from "@google/generative-ai";
import { GeminiSlideResponse, Language } from "./types";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

interface GenerateSlidesOptions {
  topic: string;
  contextText: string;
  language: Language;
  numSlides: number;
}

export function buildContextString(
  fileTexts: { name: string; text: string }[],
  details: string,
  referenceUrls: string[]
): string {
  const parts: string[] = [];

  if (details.trim()) {
    parts.push(`## User-provided details\n${details}`);
  }

  for (const f of fileTexts) {
    parts.push(`## Extracted content from: ${f.name}\n${f.text}`);
  }

  if (referenceUrls.length > 0) {
    parts.push(`## Reference URLs\n${referenceUrls.map((u, i) => `[${i + 1}] ${u}`).join("\n")}`);
  }

  return parts.join("\n\n");
}

export async function generateSlides(
  opts: GenerateSlidesOptions
): Promise<GeminiSlideResponse> {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const langInstruction =
    opts.language === "ja"
      ? "すべてのテキストは日本語で記述してください。"
      : "All text must be written in English.";

  const contentSlides = Math.max(opts.numSlides - 3, 1); // title + toc + refs = 3 fixed

  const prompt = `You are a professional presentation architect.

## Task
Create a complete slide deck. ${langInstruction}

## Topic
${opts.topic}

## Supporting Material
${opts.contextText || "(No additional context provided)"}

## Requirements
- Total slides: ${opts.numSlides}
- Mandatory slides: 1 title slide, 1 table of contents slide, 1 references slide (at the end)
- Content slides: ${contentSlides} slides filling the middle
- Each content slide: 4-6 bullet points, each ≤ 20 words, concise and impactful
- TOC slide must list every content slide title with its page number (title=1, toc=2, content starts at 3)
- References slide must list all URLs and file sources used
- ${langInstruction}

## Output Rules (STRICT)
- Return ONLY valid JSON. No markdown fences, no explanation text.
- Use this exact schema:

{
  "slides": [
    {
      "type": "title",
      "title": "...",
      "subtitle": "..."
    },
    {
      "type": "toc",
      "title": "Table of Contents",
      "tocItems": [
        { "pageNumber": 3, "title": "..." }
      ]
    },
    {
      "type": "content",
      "title": "...",
      "bullets": ["...", "...", "...", "...", "..."],
      "imageHint": "brief description of ideal visual (optional)"
    },
    {
      "type": "references",
      "title": "References",
      "references": ["...", "..."]
    }
  ],
  "metadata": {
    "topic": "${opts.topic.replace(/"/g, '\\"')}",
    "language": "${opts.language}",
    "generatedAt": "${new Date().toISOString()}"
  }
}`;

  const result = await model.generateContent(prompt);
  const raw = result.response.text();

  // Strip markdown fences if present
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/i, "")
    .trim();

  let parsed: GeminiSlideResponse;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    // Fallback: extract first JSON object
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      parsed = JSON.parse(match[0]);
    } else {
      throw new Error("Gemini response contained no parseable JSON");
    }
  }

  return parsed;
}
