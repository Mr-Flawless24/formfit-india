import { describe, expect, it } from "vitest";
import {
  detectImageFormatFromBytes,
  MAX_FILE_BYTES,
  parseImageDimensionsFromBytes,
  validateImageBytes,
} from "../image/validate";

function makePngBytes(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(32);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  // IHDR chunk length = 13
  bytes.set([0x00, 0x00, 0x00, 0x0d], 8);
  // "IHDR"
  bytes.set([0x49, 0x48, 0x44, 0x52], 12);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width, false);
  view.setUint32(20, height, false);
  return bytes;
}

function makeJpegSof0Bytes(width: number, height: number): Uint8Array {
  return new Uint8Array([
    0xff, 0xd8, // SOI
    0xff, 0xe0, 0x00, 0x06, 0x4a, 0x46, 0x49, 0x46, // APP0 dummy
    0xff, 0xc0, // SOF0
    0x00, 0x0b, // length
    0x08, // precision
    (height >> 8) & 0xff,
    height & 0xff,
    (width >> 8) & 0xff,
    width & 0xff,
    0x03, // components
    0x01, 0x11, 0x00,
    0xff, 0xd9, // EOI
  ]);
}

function makeWebpVp8xBytes(width: number, height: number): Uint8Array {
  const b = new Uint8Array(30);
  b.set([0x52, 0x49, 0x46, 0x46], 0); // RIFF
  b.set([0x57, 0x45, 0x42, 0x50], 8); // WEBP
  b.set([0x56, 0x50, 0x38, 0x58], 12); // VP8X
  const wMinus1 = width - 1;
  const hMinus1 = height - 1;
  b[24] = wMinus1 & 0xff;
  b[25] = (wMinus1 >> 8) & 0xff;
  b[26] = (wMinus1 >> 16) & 0xff;
  b[27] = hMinus1 & 0xff;
  b[28] = (hMinus1 >> 8) & 0xff;
  b[29] = (hMinus1 >> 16) & 0xff;
  return b;
}

describe("validateImageBytes & magic bytes", () => {
  it("rejects empty files", () => {
    const res = validateImageBytes(new Uint8Array(0), "empty.jpg");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("EMPTY_FILE");
  });

  it("rejects oversized files", () => {
    const huge = new Uint8Array(MAX_FILE_BYTES + 1);
    huge.set([0xff, 0xd8, 0xff], 0);
    const res = validateImageBytes(huge, "huge.jpg");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("TOO_LARGE");
  });

  it("rejects disguised PDF with .jpg extension", () => {
    const pdf = new TextEncoder().encode("%PDF-1.7\n...");
    const res = validateImageBytes(pdf, "fake.jpg");
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.code).toBe("UNSUPPORTED_MAGIC");
      expect(res.message).toContain("PDF");
    }
  });

  it("rejects SVG disguised as image", () => {
    const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    const res = validateImageBytes(svg, "vector.png");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.message).toContain("SVG");
  });

  it("accepts valid JPEG, PNG, WebP and parses dimensions", () => {
    const png = makePngBytes(200, 230);
    expect(validateImageBytes(png, "photo.png")).toMatchObject({
      ok: true,
      detectedFormat: "image/png",
    });
    expect(parseImageDimensionsFromBytes(png)).toEqual({
      format: "image/png",
      width: 200,
      height: 230,
    });

    const jpg = makeJpegSof0Bytes(140, 60);
    expect(validateImageBytes(jpg, "sig.jpg")).toMatchObject({
      ok: true,
      detectedFormat: "image/jpeg",
    });
    expect(parseImageDimensionsFromBytes(jpg)).toEqual({
      format: "image/jpeg",
      width: 140,
      height: 60,
    });

    const webp = makeWebpVp8xBytes(480, 640);
    expect(detectImageFormatFromBytes(webp)).toBe("image/webp");
    expect(parseImageDimensionsFromBytes(webp)).toEqual({
      format: "image/webp",
      width: 480,
      height: 640,
    });
  });

  it("warns on GIF static frame export", () => {
    const gif = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 10, 0, 10, 0]);
    const res = validateImageBytes(gif, "anim.gif");
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.detectedFormat).toBe("image/gif");
      expect(res.warning).toContain("first frame");
    }
  });
});
