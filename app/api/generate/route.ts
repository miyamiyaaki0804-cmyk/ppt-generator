export const runtime = "nodejs";
export const maxDuration = 60;

import { NextRequest, NextResponse } from "next/server";
import { extractPdf } from "@/lib/extractors/pdf-extractor";
import { extractDocx } from "@/lib/extractors/docx-extractor";
import { buildContextString, generateSlides } from "@/lib/gemini";
import { buildPptx } from "@/lib/pptx-builder";
import { ExtractedFile, Language } from "@/lib/types";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\u3000-\u9fff\u30a0-\u30ff\u3040-\u309f]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "presentation";
}

async function extractFile(file: File): Promise<ExtractedFile> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const name = file.name.toLowerCase();

  if (name.endsWith(".pdf")) {
    const text = await extractPdf(buffer);
    return { name: file.name, mimeType: "application/pdf", textContent: text };
  }

  if (name.endsWith(".docx")) {
    const text = await extractDocx(buffer);
    return {
      name: file.name,
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      textContent: text,
    };
  }

  if (name.match(/\.(jpg|jpeg|png)$/)) {
    return {
      name: file.name,
      mimeType: file.type || "image/jpeg",
      imageBase64: buffer.toString("base64"),
    };
  }

  return { name: file.name, mimeType: file.type };
}

export async function POST(request: NextRequest): Promise<Response> {
  try {
    const formData = await request.formData();

    const topic = (formData.get("topic") as string | null)?.trim() ?? "";
    const details = (formData.get("details") as string | null)?.trim() ?? "";
    const language = ((formData.get("language") as string | null) ?? "en") as Language;
    const numSlides = Math.min(
      20,
      Math.max(5, parseInt((formData.get("numSlides") as string | null) ?? "10", 10))
    );

    let referenceUrls: string[] = [];
    try {
      referenceUrls = JSON.parse((formData.get("referenceUrls") as string | null) ?? "[]");
    } catch {
      referenceUrls = [];
    }

    if (!topic) {
      return NextResponse.json({ error: "Topic is required." }, { status: 400 });
    }

    // Process uploaded files
    const rawFiles = formData.getAll("files") as File[];
    const extracted: ExtractedFile[] = await Promise.all(
      rawFiles.filter((f) => f.size > 0).map(extractFile)
    );

    // Build context string from file texts
    const fileTexts = extracted
      .filter((f) => f.textContent)
      .map((f) => ({ name: f.name, text: f.textContent! }));
    const contextText = buildContextString(fileTexts, details, referenceUrls);

    // Generate slide content via Gemini
    const slideData = await generateSlides({ topic, contextText, language, numSlides });

    // Build PPTX
    const pptxBuffer = await buildPptx(slideData, extracted);

    const filename = `${slugify(topic)}.pptx`;
    return new Response(pptxBuffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(pptxBuffer.byteLength),
      },
    });
  } catch (err: unknown) {
    console.error("[/api/generate] Error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
