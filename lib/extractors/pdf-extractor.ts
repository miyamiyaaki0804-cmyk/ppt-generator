import pdfParse from "pdf-parse";

export async function extractPdf(buffer: Buffer): Promise<string> {
  const data = await pdfParse(buffer);
  // Cap at 12,000 chars to avoid Gemini token overflow
  return data.text.slice(0, 12000);
}
