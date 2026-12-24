import JSZip from "jszip";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { PDF_FROM_TOOLS, PDF_TOOLS, PDF_TO_TOOLS } from "../pdf/catalog";
import {
  computeProportionalColWidths,
  convertExcelToPdf,
  convertPdfToPdfA,
  isDarkHexColor,
  parsePageRange,
  sanitizeWinAnsi,
  wrapText,
} from "../pdf/converters";
import { buildDocxBlob, buildPptxBlob, parsePptxBytes } from "../pdf/ooxml";
import { buildMinimalSrgbIccProfile, buildPdfAXmpMetadata } from "../pdf/pdfa";

function makeTestFile(bytes: Uint8Array, name: string, type: string): File {
  const blob = new Blob([new Uint8Array(bytes).buffer], { type });
  return Object.assign(blob, {
    name,
    lastModified: Date.now(),
    webkitRelativePath: "",
  }) as unknown as File;
}

describe("PDF tools suite catalog & helpers", () => {
  it("defines exactly 5 Convert-to-PDF and 5 Convert-from-PDF tools with unique SEO metadata", () => {
    expect(PDF_TO_TOOLS).toHaveLength(5);
    expect(PDF_FROM_TOOLS).toHaveLength(5);
    expect(PDF_TOOLS).toHaveLength(10);

    const routes = new Set(PDF_TOOLS.map((t) => t.route));
    const titles = new Set(PDF_TOOLS.map((t) => t.title));
    const descs = new Set(PDF_TOOLS.map((t) => t.metaDescription));
    expect(routes.size).toBe(10);
    expect(titles.size).toBe(10);
    expect(descs.size).toBe(10);

    for (const tool of PDF_TOOLS) {
      expect(tool.route.endsWith("/")).toBe(true);
      expect(`${tool.title} | FormFit India`.length).toBeLessThanOrEqual(60);
      expect(tool.metaDescription.length).toBeGreaterThanOrEqual(70);
      expect(tool.metaDescription.length).toBeLessThanOrEqual(155);
      expect(tool.faqs.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("parses page ranges accurately and handles reversed/invalid tokens", () => {
    expect(parsePageRange("", 4)).toEqual([1, 2, 3, 4]);
    expect(parsePageRange("1, 3-4", 5)).toEqual([1, 3, 4]);
    expect(parsePageRange("4-2, 99, abc", 5)).toEqual([2, 3, 4]);
    expect(parsePageRange("invalid", 3)).toEqual([1, 2, 3]);
    expect(parsePageRange("1-2", 0)).toEqual([]);
  });

  it("sanitizes non-WinAnsi glyphs cleanly for pdf-lib Helvetica", () => {
    const out = sanitizeWinAnsi("Fee: ₹500 — “Verified” • 200×230 → OK");
    expect(out).toContain("Rs. 500");
    expect(out).toContain("-");
    expect(out).toContain("200x230");
    expect(out).toContain("->");
    expect(out).not.toMatch(/[\u20B9\u2014\u201C\u201D\u2192]/);
  });

  it("evaluates relative luminance accurately for slide backgrounds", () => {
    expect(isDarkHexColor("#0F172A")).toBe(true);
    expect(isDarkHexColor("#001A4D")).toBe(true);
    expect(isDarkHexColor("#10E0B0")).toBe(false);
    expect(isDarkHexColor("#FFFFFF")).toBe(false);
    expect(isDarkHexColor("#F1F5F9")).toBe(false);
  });

  it("wraps long unbreakable tokens so no line exceeds maxWidth", async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const maxWidth = 140;
    const longUrl = "https://formfitindia.in/very-long-unbreakable-application-token-1234567890abcdef";
    const lines = wrapText(`Verify ${longUrl} now`, font, 10, maxWidth);
    expect(lines.length).toBeGreaterThan(2);
    for (const line of lines) {
      expect(font.widthOfTextAtSize(line, 10)).toBeLessThanOrEqual(maxWidth + 0.5);
    }
  });

  it("computes proportional column widths and preserves all columns in Excel-to-PDF even with a 1-cell title row", async () => {
    const rows = [
      ["Quarterly Report"],
      ["ID", "Candidate Full Name", "Exam", "Status", "Score"],
      ["1", "Aarav Sharma", "SSC CGL", "Verified", "158.5"],
    ];
    const widths = computeProportionalColWidths(rows, 5, 500);
    expect(widths).toHaveLength(5);
    expect(widths.reduce((a, b) => a + b, 0)).toBeCloseTo(500, 3);
    expect(widths[1]).toBeGreaterThan(widths[0]);

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, "Report");
    const xlsxBytes = new Uint8Array(XLSX.write(wb, { type: "array", bookType: "xlsx" }));
    const file = makeTestFile(
      xlsxBytes,
      "report.xlsx",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    const res = await convertExcelToPdf(file, {
      pageSize: "a4",
      orientation: "landscape",
      margins: "small",
    });
    expect(res.sizeBytes).toBeGreaterThan(500);
    expect(res.previewTable?.[0]?.rows[1]).toHaveLength(5);
    expect(res.pageCount).toBe(1);
    expect(res.previewTable?.[0]?.rows[1][4]).toBe("Score");
  });

  it("builds a valid IEC 61966-2.1 sRGB ICC v2.1 profile and emits PDFString in PDF/A-2b OutputIntent", async () => {
    const icc = buildMinimalSrgbIccProfile();
    expect(icc.length).toBeGreaterThan(256);
    const sizeHeader =
      ((icc[0] << 24) | (icc[1] << 16) | (icc[2] << 8) | icc[3]) >>> 0;
    expect(sizeHeader).toBe(icc.length);
    const acsp = new TextDecoder("ascii").decode(icc.slice(36, 40));
    expect(acsp).toBe("acsp");
    const colorSpace = new TextDecoder("ascii").decode(icc.slice(16, 20));
    expect(colorSpace).toBe("RGB ");

    const xmp = buildPdfAXmpMetadata('SSC & "Notice" <2026>', "2026-12-24T00:00:00.000Z");
    expect(xmp).toContain("<pdfaid:part>2</pdfaid:part>");
    expect(xmp).toContain("<pdfaid:conformance>B</pdfaid:conformance>");
    expect(xmp).toContain("SSC &amp; &quot;Notice&quot; &lt;2026&gt;");

    // Verify metadata-mode PDF/A writes PDFString (sRGB IEC61966-2.1), not PDFName /#28sRGB...
    const srcPdf = await PDFDocument.create();
    srcPdf.addPage([400, 400]);
    const srcBytes = await srcPdf.save();
    const srcFile = makeTestFile(new Uint8Array(srcBytes), "sample.pdf", "application/pdf");
    const pdfa = await convertPdfToPdfA(srcFile, { pdfaMode: "metadata" });
    const pdfaBytes = new Uint8Array(await pdfa.primaryBlob.arrayBuffer());
    const rawLatin1 = new TextDecoder("latin1").decode(pdfaBytes);
    expect(rawLatin1).toContain("/OutputConditionIdentifier (sRGB IEC61966-2.1)");
    expect(rawLatin1).not.toContain("/#28sRGB");
  });

  it("generates valid OOXML .docx (with namespaces & image drawing metadata) and parses .pptx media variants", async () => {
    const fakeJpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0xff, 0xd9]);
    const docxBlob = await buildDocxBlob(
      [
        {
          blocks: [
            { kind: "heading", text: "Test Heading" },
            { kind: "paragraph", text: "Body line with <xml> & chars." },
          ],
        },
        {
          blocks: [],
          imageBytes: fakeJpg,
          imageWidthPx: 800,
          imageHeightPx: 1000,
        },
      ],
      "Unit Test Doc"
    );
    const docxZip = await JSZip.loadAsync(await docxBlob.arrayBuffer());
    const docXml = await docxZip.files["word/document.xml"].async("string");
    expect(docXml).toContain("Test Heading");
    expect(docXml).toContain("&lt;xml&gt; &amp; chars.");
    expect(docXml).toContain('xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"');
    expect(docXml).toContain("wp:cNvGraphicFramePr");
    expect(docXml).toContain("wp:effectExtent");

    // Build and round-trip a 2-slide PPTX
    const pptxBlob = await buildPptxBlob(
      [
        { imageBytes: fakeJpg, widthPx: 1280, heightPx: 720, notesText: "Speaker Note 1" },
        { imageBytes: fakeJpg, widthPx: 1280, heightPx: 720, notesText: "Speaker Note 2" },
      ],
      "Unit Deck"
    );
    const pptxZip = await JSZip.loadAsync(await pptxBlob.arrayBuffer());
    expect(pptxZip.files["ppt/slides/slide1.xml"]).toBeDefined();
    expect(pptxZip.files["ppt/slides/slide2.xml"]).toBeDefined();
    const notes1 = await pptxZip.files["ppt/notesSlides/notesSlide1.xml"].async("string");
    expect(notes1).toContain("Speaker Note 1");

    // Parse a crafted PPTX with text, background color, and /ppt/media/ target path
    const rawZip = new JSZip();
    rawZip.file(
      "ppt/slides/slide1.xml",
      `<p:sld><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="112233"/></a:solidFill></p:bgPr></p:bg><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>Hello Deck</a:t></a:r></a:p><a:p><a:r><a:t>Bullet One</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>`
    );
    rawZip.file(
      "ppt/slides/_rels/slide1.xml.rels",
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId2" Target="/ppt/media/image1.jpg"/></Relationships>`
    );
    rawZip.file("ppt/media/image1.jpg", fakeJpg);
    const parsed = await parsePptxBytes(await rawZip.generateAsync({ type: "uint8array" }));
    expect(parsed).toHaveLength(1);
    expect(parsed[0].title).toBe("Hello Deck");
    expect(parsed[0].lines).toEqual(["Bullet One"]);
    expect(parsed[0].bgHex).toBe("#112233");
    expect(parsed[0].images).toHaveLength(1);
    expect(parsed[0].images[0].mime).toBe("image/jpeg");
  });
});
