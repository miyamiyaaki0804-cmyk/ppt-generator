import mammoth from "mammoth";

export async function extractDocx(buffer: Buffer): Promise<string> {
  const result = await mammoth.extractRawText({ buffer });
  // Cap at 12,000 chars to avoid Gemini token overflow
  return result.value.slice(0, 12000);
}
