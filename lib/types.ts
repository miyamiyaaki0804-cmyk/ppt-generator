export type Language = "en" | "ja";

export interface GenerateRequest {
  topic: string;
  details: string;
  language: Language;
  numSlides: number;
  referenceUrls: string[];
}

export interface TocItem {
  pageNumber: number;
  title: string;
}

export interface SlideData {
  type: "title" | "toc" | "content" | "references";
  title: string;
  subtitle?: string;
  bullets?: string[];
  tocItems?: TocItem[];
  references?: string[];
  imageHint?: string;
}

export interface GeminiSlideResponse {
  slides: SlideData[];
  metadata: {
    topic: string;
    language: Language;
    generatedAt: string;
  };
}

export interface ExtractedFile {
  name: string;
  mimeType: string;
  textContent?: string;
  imageBase64?: string;
}

export type GenerateStep = "idle" | "uploading" | "ai" | "pptx" | "done" | "error";
