import { describe, expect, it } from "vitest";
import {
  getExifCanvasTransform,
  getOrientedDimensions,
  parseExifOrientation,
} from "../image/exif";
import type { ExifOrientation } from "../types";

function buildJpegWithExifOrientation(
  orientation: number,
  littleEndian: boolean
): Uint8Array {
  // SOI (2) + APP1 marker (2) + len (2) + "Exif\0\0" (6) + TIFF header (8) + IFD count (2) + 1 entry (12) + next IFD (4) = 38 bytes
  const buf = new Uint8Array(38);
  const view = new DataView(buf.buffer);
  buf[0] = 0xff;
  buf[1] = 0xd8;
  buf[2] = 0xff;
  buf[3] = 0xe1;
  view.setUint16(4, 34, false); // APP1 length (always big-endian in JPEG markers)
  // "Exif\0\0"
  buf.set([0x45, 0x78, 0x69, 0x66, 0x00, 0x00], 6);

  const tiff = 12;
  if (littleEndian) {
    buf[tiff] = 0x49;
    buf[tiff + 1] = 0x49;
  } else {
    buf[tiff] = 0x4d;
    buf[tiff + 1] = 0x4d;
  }
  view.setUint16(tiff + 2, 0x002a, littleEndian);
  view.setUint32(tiff + 4, 8, littleEndian); // IFD0 offset from tiff start

  const ifd = tiff + 8;
  view.setUint16(ifd, 1, littleEndian); // 1 entry
  view.setUint16(ifd + 2, 0x0112, littleEndian); // Orientation tag
  view.setUint16(ifd + 4, 3, littleEndian); // SHORT
  view.setUint32(ifd + 6, 1, littleEndian); // count 1
  view.setUint16(ifd + 10, orientation, littleEndian);
  return buf;
}

describe("EXIF orientation parser", () => {
  it("parses little-endian EXIF orientations 1..8", () => {
    for (let o = 1; o <= 8; o++) {
      const jpeg = buildJpegWithExifOrientation(o, true);
      expect(parseExifOrientation(jpeg)).toBe(o);
    }
  });

  it("parses big-endian EXIF orientations 1..8", () => {
    for (let o = 1; o <= 8; o++) {
      const jpeg = buildJpegWithExifOrientation(o, false);
      expect(parseExifOrientation(jpeg)).toBe(o);
    }
  });

  it("defaults to 1 for non-JPEG or missing EXIF", () => {
    expect(parseExifOrientation(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe(1);
    expect(parseExifOrientation(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]))).toBe(1);
  });

  it("swaps oriented dimensions for orientations 5..8", () => {
    expect(getOrientedDimensions(400, 300, 1)).toEqual({ width: 400, height: 300 });
    expect(getOrientedDimensions(400, 300, 3)).toEqual({ width: 400, height: 300 });
    for (const o of [5, 6, 7, 8] as ExifOrientation[]) {
      expect(getOrientedDimensions(400, 300, o)).toEqual({ width: 300, height: 400 });
    }
  });

  it("returns valid 6-element affine transforms", () => {
    const t6 = getExifCanvasTransform(400, 300, 6);
    expect(t6).toEqual([0, 1, -1, 0, 300, 0]);
  });
});
