import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import { PDF_FROM_TOOLS, PDF_TOOLS, PDF_TO_TOOLS } from "../pdf/catalog";
import { parsePageRange, sanitizeWinAnsi } from "../pdf/converters";
import { buildDocxBlob, buildPptxBlob, parsePptxBytes } from "../pdf/ooxml";
import { buildMinimalSrgbIccProfile, buildPdfAXmpMetadata } from "../pdf/pdfa";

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

  it("builds a valid IEC 61966-2.1 sRGB ICC v2.1 profile and PDF/A-2b XMP metadata", () => {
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
  });

  it("generates valid OOXML .docx and .pptx packages and parses .pptx slides", async () => {
    const docxBlob = await buildDocxBlob(
      [
        {
          blocks: [
            { kind: "heading", text: "Test Heading" },
            { kind: "paragraph", text: "Body line with <xml> & chars." },
          ],
        },
      ],
      "Unit Test Doc"
    );
    const docxZip = await JSZip.loadAsync(await docxBlob.arrayBuffer());
    const docXml = await docxZip.files["word/document.xml"].async("string");
    expect(docXml).toContain("Test Heading");
    expect(docXml).toContain("&lt;xml&gt; &amp; chars.");

    // Build and round-trip a 2-slide PPTX
    const fakeJpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0xff, 0xd9]);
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

    // Parse a crafted PPTX with text & background color
    const rawZip = new JSZip();
    rawZip.file(
      "ppt/slides/slide1.xml",
      `<p:sld><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="112233"/></a:solidFill></p:bgPr></p:bg><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>Hello Deck</a:t></a:r></a:p><a:p><a:r><a:t>Bullet One</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>`
    );
    const parsed = await parsePptxBytes(await rawZip.generateAsync({ type: "uint8array" }));
    expect(parsed).toHaveLength(1);
    expect(parsed[0].title).toBe("Hello Deck");
    expect(parsed[0].lines).toEqual(["Bullet One"]);
    expect(parsed[0].bgHex).toBe("#112233");
  });
});
