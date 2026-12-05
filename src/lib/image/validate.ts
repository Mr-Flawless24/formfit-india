import type { DetectedImageFormat, ValidationResult } from "../types";

export const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB safety limit for browser memory

function matchPrefix(bytes: Uint8Array, prefix: number[], offset = 0): boolean {
  if (bytes.length < offset + prefix.length) return false;
  for (let i = 0; i < prefix.length; i++) {
    if (bytes[offset + i] !== prefix[i]) return false;
  }
  return true;
}

export function detectImageFormatFromBytes(bytes: Uint8Array): DetectedImageFormat {
  if (bytes.length < 4) return "unknown";

  // JPEG: FF D8 FF
  if (matchPrefix(bytes, [0xff, 0xd8, 0xff])) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (matchPrefix(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return "image/png";
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    bytes.length >= 12 &&
    matchPrefix(bytes, [0x52, 0x49, 0x46, 0x46], 0) &&
    matchPrefix(bytes, [0x57, 0x45, 0x42, 0x50], 8)
  ) {
    return "image/webp";
  }

  // GIF: "GIF87a" or "GIF89a"
  if (
    matchPrefix(bytes, [0x47, 0x49, 0x46, 0x38, 0x37, 0x61]) ||
    matchPrefix(bytes, [0x47, 0x49, 0x46, 0x38, 0x39, 0x61])
  ) {
    return "image/gif";
  }

  // BMP: "BM"
  if (matchPrefix(bytes, [0x42, 0x4d]) && bytes.length >= 26) {
    return "image/bmp";
  }

  return "unknown";
}

function readAscii(bytes: Uint8Array, offset: number, len: number): string {
  let out = "";
  for (let i = 0; i < len && offset + i < bytes.length; i++) {
    out += String.fromCharCode(bytes[offset + i]);
  }
  return out;
}

export function parseImageDimensionsFromBytes(
  bytes: Uint8Array
): { format: DetectedImageFormat; width: number | null; height: number | null } {
  const format = detectImageFormatFromBytes(bytes);

  if (format === "image/png" && bytes.length >= 24) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (readAscii(bytes, 12, 4) === "IHDR") {
      return {
        format,
        width: view.getUint32(16, false),
        height: view.getUint32(20, false),
      };
    }
  }

  if (format === "image/jpeg") {
    let offset = 2;
    while (offset + 4 < bytes.length) {
      if (bytes[offset] !== 0xff) {
        offset++;
        continue;
      }
      // Skip fill 0xFF bytes
      while (offset < bytes.length && bytes[offset] === 0xff) offset++;
      if (offset >= bytes.length) break;

      const marker = bytes[offset++];
      // Standalone markers without length
      if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        continue;
      }
      if (offset + 2 > bytes.length) break;
      const segLen = (bytes[offset] << 8) | bytes[offset + 1];
      if (segLen < 2 || offset + segLen > bytes.length) break;

      // SOF0..SOF3, SOF5..SOF7, SOF9..SOF11, SOF13..SOF15
      const isSof =
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf);
      if (isSof && segLen >= 7) {
        const height = (bytes[offset + 3] << 8) | bytes[offset + 4];
        const width = (bytes[offset + 5] << 8) | bytes[offset + 6];
        return { format, width, height };
      }
      offset += segLen;
    }
  }

  if (format === "image/webp" && bytes.length >= 30) {
    const chunk = readAscii(bytes, 12, 4);
    if (chunk === "VP8X" && bytes.length >= 30) {
      const width = 1 + (bytes[24] | (bytes[25] << 8) | (bytes[26] << 16));
      const height = 1 + (bytes[27] | (bytes[28] << 8) | (bytes[29] << 16));
      return { format, width, height };
    }
    if (chunk === "VP8 " && bytes.length >= 30) {
      // Lossy VP8 bitstream frame header starts at byte 20; sync code 0x9D 0x01 0x2A at 23..25
      if (bytes[23] === 0x9d && bytes[24] === 0x01 && bytes[25] === 0x2a) {
        const width = (bytes[26] | (bytes[27] << 8)) & 0x3fff;
        const height = (bytes[28] | (bytes[29] << 8)) & 0x3fff;
        return { format, width, height };
      }
    }
    if (chunk === "VP8L" && bytes.length >= 25 && bytes[20] === 0x2f) {
      const b0 = bytes[21];
      const b1 = bytes[22];
      const b2 = bytes[23];
      const b3 = bytes[24];
      const width = 1 + (b0 | ((b1 & 0x3f) << 8));
      const height = 1 + (((b1 & 0xc0) >> 6) | (b2 << 2) | ((b3 & 0x0f) << 10));
      return { format, width, height };
    }
  }

  if (format === "image/gif" && bytes.length >= 10) {
    const width = bytes[6] | (bytes[7] << 8);
    const height = bytes[8] | (bytes[9] << 8);
    return { format, width, height };
  }

  if (format === "image/bmp" && bytes.length >= 26) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const width = Math.abs(view.getInt32(18, true));
    const height = Math.abs(view.getInt32(22, true));
    return { format, width, height };
  }

  return { format, width: null, height: null };
}

export function validateImageBytes(bytes: Uint8Array, fileName = "file"): ValidationResult {
  if (bytes.length === 0) {
    return {
      ok: false,
      code: "EMPTY_FILE",
      message: `"${fileName}" is empty (0 bytes). Choose a valid JPEG, PNG, or WebP image.`,
    };
  }

  if (bytes.length > MAX_FILE_BYTES) {
    const mb = (bytes.length / (1024 * 1024)).toFixed(1);
    return {
      ok: false,
      code: "TOO_LARGE",
      message: `"${fileName}" is ${mb} MB, which exceeds the 25 MB in-browser safety limit.`,
    };
  }

  const detectedFormat = detectImageFormatFromBytes(bytes);
  if (detectedFormat === "unknown") {
    // Helpful hint for PDF/SVG/HEIC
    const head = readAscii(bytes, 0, Math.min(12, bytes.length));
    if (head.startsWith("%PDF")) {
      return {
        ok: false,
        code: "UNSUPPORTED_MAGIC",
        message: `"${fileName}" is a PDF document, not an image. Export or screenshot the page as JPEG or PNG first.`,
      };
    }
    if (head.includes("<svg") || head.includes("<?xml")) {
      return {
        ok: false,
        code: "UNSUPPORTED_MAGIC",
        message: `"${fileName}" appears to be an SVG/XML file. Raster JPEG, PNG, or WebP images are required.`,
      };
    }
    if (head.slice(4, 8) === "ftyp") {
      return {
        ok: false,
        code: "UNSUPPORTED_MAGIC",
        message: `"${fileName}" looks like a HEIC/AVIF container. Convert it to JPEG or PNG before loading.`,
      };
    }
    return {
      ok: false,
      code: "UNSUPPORTED_MAGIC",
      message: `"${fileName}" does not have a valid JPEG, PNG, WebP, GIF, or BMP file signature (magic bytes mismatch).`,
    };
  }

  const dims = parseImageDimensionsFromBytes(bytes);
  if (dims.width === 0 || dims.height === 0) {
    return {
      ok: false,
      code: "CORRUPT_HEADER",
      message: `"${fileName}" has corrupt image dimensions (0 px).`,
    };
  }

  const warning =
    detectedFormat === "image/gif"
      ? "GIF detected: only the first frame will be exported as a static image."
      : undefined;

  return {
    ok: true,
    detectedFormat,
    byteLength: bytes.length,
    warning,
  };
}
