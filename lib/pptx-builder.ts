import PptxGenJS from "pptxgenjs";
import { ExtractedFile, GeminiSlideResponse, SlideData } from "./types";

// ── Design Tokens ──────────────────────────────────────────────────
const THEME = {
  dark: "1A1F35",
  darkAlt: "252B45",
  accent: "4F6EF7",
  accentLight: "7B93F9",
  white: "FFFFFF",
  offWhite: "F0F2FF",
  bullet: "CBD2FF",
  titleBg: "0D1022",
  muted: "8892B0",
  refBg: "0F1428",
};

const FONT_EN = "Calibri";
const FONT_JA = "Yu Gothic";

// ── Slide Dimensions (LAYOUT_WIDE 13.33" × 7.5") ──────────────────
const W = 13.33;
const H = 7.5;
const HEADER_Y = 0;
const HEADER_H = 1.05;
const FOOTER_H = 0.35;
const BODY_Y = HEADER_Y + HEADER_H;
const BODY_H = H - HEADER_H - FOOTER_H;
const MARGIN = 0.4;

// ── Helpers ────────────────────────────────────────────────────────

function addBackground(slide: PptxGenJS.Slide, color: string) {
  slide.addShape("rect", {
    x: 0, y: 0, w: W, h: H,
    fill: { color },
    line: { color, width: 0 },
  });
}

function addHeaderBar(slide: PptxGenJS.Slide, title: string, isJa: boolean) {
  // Accent header bar
  slide.addShape("rect", {
    x: 0, y: HEADER_Y, w: W, h: HEADER_H,
    fill: { color: THEME.accent },
    line: { color: THEME.accent, width: 0 },
  });
  // Title text
  slide.addText(title, {
    x: MARGIN, y: HEADER_Y + 0.05,
    w: W - MARGIN * 2, h: HEADER_H - 0.1,
    fontSize: 24,
    bold: true,
    color: THEME.white,
    fontFace: isJa ? FONT_JA : FONT_EN,
    valign: "middle",
    wrap: true,
  });
}

function addFooter(slide: PptxGenJS.Slide, pageNum: number, total: number) {
  const footerY = H - FOOTER_H;
  slide.addShape("rect", {
    x: 0, y: footerY, w: W, h: FOOTER_H,
    fill: { color: THEME.titleBg },
    line: { color: THEME.titleBg, width: 0 },
  });
  slide.addText(`${pageNum} / ${total}`, {
    x: W - 1.2, y: footerY,
    w: 1.0, h: FOOTER_H,
    fontSize: 9,
    color: THEME.muted,
    fontFace: FONT_EN,
    align: "right",
    valign: "middle",
  });
}

// ── Title Slide ────────────────────────────────────────────────────
function buildTitleSlide(
  slide: PptxGenJS.Slide,
  data: SlideData,
  total: number,
  isJa: boolean
) {
  addBackground(slide, THEME.titleBg);

  // Decorative accent stripe (top-right corner)
  slide.addShape("rect", {
    x: W - 3.5, y: 0, w: 3.5, h: 0.18,
    fill: { color: THEME.accent },
    line: { color: THEME.accent, width: 0 },
  });
  slide.addShape("rect", {
    x: W - 2.2, y: 0.22, w: 2.2, h: 0.12,
    fill: { color: THEME.accentLight },
    line: { color: THEME.accentLight, width: 0 },
  });

  // Main title
  slide.addText(data.title, {
    x: 0.8, y: 1.8,
    w: W - 1.6, h: 2.4,
    fontSize: 40,
    bold: true,
    color: THEME.white,
    fontFace: isJa ? FONT_JA : FONT_EN,
    align: "center",
    valign: "middle",
    wrap: true,
  });

  // Subtitle
  if (data.subtitle) {
    slide.addText(data.subtitle, {
      x: 0.8, y: 4.3,
      w: W - 1.6, h: 0.9,
      fontSize: 18,
      color: THEME.bullet,
      fontFace: isJa ? FONT_JA : FONT_EN,
      align: "center",
      valign: "middle",
      wrap: true,
    });
  }

  // Date bottom-left
  const now = new Date().toLocaleDateString(isJa ? "ja-JP" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  slide.addText(now, {
    x: MARGIN, y: H - 0.7,
    w: 4, h: 0.4,
    fontSize: 11,
    color: THEME.muted,
    fontFace: FONT_EN,
  });

  // Language badge
  slide.addShape("roundRect", {
    x: W - 1.5, y: H - 0.7,
    w: 1.1, h: 0.35,
    fill: { color: THEME.accent },
    line: { color: THEME.accent, width: 0 },
    rectRadius: 0.08,
  });
  slide.addText(isJa ? "日本語" : "English", {
    x: W - 1.5, y: H - 0.7,
    w: 1.1, h: 0.35,
    fontSize: 10,
    bold: true,
    color: THEME.white,
    fontFace: isJa ? FONT_JA : FONT_EN,
    align: "center",
    valign: "middle",
  });

  addFooter(slide, 1, total);
}

// ── TOC Slide ──────────────────────────────────────────────────────
function buildTocSlide(
  slide: PptxGenJS.Slide,
  data: SlideData,
  pageNum: number,
  total: number,
  isJa: boolean
) {
  addBackground(slide, THEME.darkAlt);
  addHeaderBar(slide, data.title, isJa);

  const items = data.tocItems ?? [];
  const ROW_H = 0.52;
  const startY = BODY_Y + 0.2;

  items.forEach((item, i) => {
    const y = startY + i * ROW_H;
    if (y + ROW_H > H - FOOTER_H - 0.1) return; // overflow guard

    // Row background (alternating)
    if (i % 2 === 0) {
      slide.addShape("rect", {
        x: MARGIN, y: y,
        w: W - MARGIN * 2, h: ROW_H - 0.04,
        fill: { color: "1E2340" },
        line: { color: "1E2340", width: 0 },
      });
    }

    // Page number badge
    slide.addShape("roundRect", {
      x: MARGIN + 0.1, y: y + 0.08,
      w: 0.42, h: 0.34,
      fill: { color: THEME.accent },
      line: { color: THEME.accent, width: 0 },
      rectRadius: 0.06,
    });
    slide.addText(String(item.pageNumber), {
      x: MARGIN + 0.1, y: y + 0.08,
      w: 0.42, h: 0.34,
      fontSize: 11,
      bold: true,
      color: THEME.white,
      fontFace: FONT_EN,
      align: "center",
      valign: "middle",
    });

    // Title text
    slide.addText(item.title, {
      x: MARGIN + 0.68, y: y + 0.06,
      w: W - MARGIN * 2 - 0.78, h: ROW_H - 0.12,
      fontSize: 15,
      color: THEME.offWhite,
      fontFace: isJa ? FONT_JA : FONT_EN,
      valign: "middle",
    });
  });

  addFooter(slide, pageNum, total);
}

// ── Content Slide ──────────────────────────────────────────────────
function buildContentSlide(
  slide: PptxGenJS.Slide,
  data: SlideData,
  pageNum: number,
  total: number,
  isJa: boolean,
  image?: ExtractedFile
) {
  addBackground(slide, THEME.dark);
  addHeaderBar(slide, data.title, isJa);

  const hasImage = !!image?.imageBase64;
  const contentW = hasImage ? W - MARGIN * 2 - 4.8 : W - MARGIN * 2;
  const bullets = data.bullets ?? [];

  if (bullets.length > 0) {
    const bulletObjs = bullets.map((b) => ({
      text: b,
      options: {
        bullet: { type: "bullet" as const, indent: 12 },
        color: THEME.offWhite,
        fontSize: 16,
        fontFace: isJa ? FONT_JA : FONT_EN,
        breakLine: true,
        paraSpaceAfter: 6,
      },
    }));

    slide.addText(bulletObjs, {
      x: MARGIN,
      y: BODY_Y + 0.2,
      w: contentW,
      h: BODY_H - 0.25,
      valign: "top",
      wrap: true,
    });
  }

  // Embedded image (right side)
  if (hasImage && image?.imageBase64) {
    const ext = image.name.split(".").pop()?.toLowerCase() ?? "jpeg";
    const mime = ext === "png" ? "image/png" : "image/jpeg";
    slide.addImage({
      data: `data:${mime};base64,${image.imageBase64}`,
      x: W - MARGIN - 4.8,
      y: BODY_Y + 0.15,
      w: 4.8,
      h: BODY_H - 0.2,
      sizing: { type: "contain", w: 4.8, h: BODY_H - 0.2 },
    });
  }

  addFooter(slide, pageNum, total);
}

// ── References Slide ───────────────────────────────────────────────
function buildRefsSlide(
  slide: PptxGenJS.Slide,
  data: SlideData,
  pageNum: number,
  total: number,
  isJa: boolean
) {
  addBackground(slide, THEME.refBg);

  // Accent header (lighter variant)
  slide.addShape("rect", {
    x: 0, y: HEADER_Y, w: W, h: HEADER_H,
    fill: { color: THEME.accentLight },
    line: { color: THEME.accentLight, width: 0 },
  });
  slide.addText(data.title, {
    x: MARGIN, y: HEADER_Y + 0.05,
    w: W - MARGIN * 2, h: HEADER_H - 0.1,
    fontSize: 24,
    bold: true,
    color: THEME.titleBg,
    fontFace: isJa ? FONT_JA : FONT_EN,
    valign: "middle",
  });

  const refs = data.references ?? [];
  const refLines = refs.map((r, i) => ({
    text: `[${i + 1}]  ${r}`,
    options: {
      color: THEME.bullet,
      fontSize: 13,
      fontFace: isJa ? FONT_JA : FONT_EN,
      breakLine: true,
      paraSpaceAfter: 8,
    },
  }));

  if (refLines.length > 0) {
    slide.addText(refLines, {
      x: MARGIN,
      y: BODY_Y + 0.2,
      w: W - MARGIN * 2,
      h: BODY_H - 0.3,
      valign: "top",
      wrap: true,
    });
  }

  addFooter(slide, pageNum, total);
}

// ── Public Entry Point ─────────────────────────────────────────────
export async function buildPptx(
  data: GeminiSlideResponse,
  files: ExtractedFile[]
): Promise<ArrayBuffer> {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "PPT Generator";
  pptx.subject = data.metadata.topic;
  pptx.title = data.metadata.topic;

  const isJa = data.metadata.language === "ja";
  const total = data.slides.length;

  // Collect images for round-robin assignment
  const images = files.filter((f) => f.imageBase64);
  let imageIdx = 0;

  data.slides.forEach((slideData, idx) => {
    const s = pptx.addSlide();
    const pageNum = idx + 1;

    switch (slideData.type) {
      case "title":
        buildTitleSlide(s, slideData, total, isJa);
        break;
      case "toc":
        buildTocSlide(s, slideData, pageNum, total, isJa);
        break;
      case "content": {
        const img = images.length > 0 ? images[imageIdx % images.length] : undefined;
        if (images.length > 0) imageIdx++;
        buildContentSlide(s, slideData, pageNum, total, isJa, img);
        break;
      }
      case "references":
        buildRefsSlide(s, slideData, pageNum, total, isJa);
        break;
    }
  });

  const buf = await pptx.write({ outputType: "arraybuffer" });
  return buf as ArrayBuffer;
}
