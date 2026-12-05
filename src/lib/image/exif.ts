import type { ExifOrientation } from "../types";

/**
 * Pure parser for JPEG EXIF Orientation tag (0x0112) in APP1 segment.
 * Supports both little-endian ("II") and big-endian ("MM") TIFF headers.
 * Returns 1..8, defaulting to 1 if absent or malformed.
 */
export function parseExifOrientation(bytes: Uint8Array): ExifOrientation {
  if (bytes.length < 12 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return 1;
  }

  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) break;
    while (offset < bytes.length && bytes[offset] === 0xff) offset++;
    if (offset >= bytes.length) break;

    const marker = bytes[offset++];
    if (marker === 0xda || marker === 0xd9) break; // SOS or EOI
    if (offset + 2 > bytes.length) break;

    const segLength = (bytes[offset] << 8) | bytes[offset + 1];
    if (segLength < 2 || offset + segLength > bytes.length) break;

    // APP1 (0xE1) with "Exif\0\0"
    if (marker === 0xe1 && segLength >= 16) {
      const segStart = offset + 2;
      if (
        bytes[segStart] === 0x45 && // E
        bytes[segStart + 1] === 0x78 && // x
        bytes[segStart + 2] === 0x69 && // i
        bytes[segStart + 3] === 0x66 && // f
        bytes[segStart + 4] === 0x00 &&
        bytes[segStart + 5] === 0x00
      ) {
        const tiffStart = segStart + 6;
        const tiffEnd = offset + segLength;
        return parseTiffOrientation(bytes, tiffStart, tiffEnd);
      }
    }

    offset += segLength;
  }

  return 1;
}

function parseTiffOrientation(
  bytes: Uint8Array,
  tiffStart: number,
  tiffEnd: number
): ExifOrientation {
  if (tiffStart + 8 > tiffEnd) return 1;

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const b0 = bytes[tiffStart];
  const b1 = bytes[tiffStart + 1];
  let littleEndian: boolean;

  if (b0 === 0x49 && b1 === 0x49) {
    littleEndian = true; // "II"
  } else if (b0 === 0x4d && b1 === 0x4d) {
    littleEndian = false; // "MM"
  } else {
    return 1;
  }

  if (view.getUint16(tiffStart + 2, littleEndian) !== 0x002a) {
    return 1;
  }

  const ifd0Offset = view.getUint32(tiffStart + 4, littleEndian);
  const ifdStart = tiffStart + ifd0Offset;
  if (ifdStart + 2 > tiffEnd) return 1;

  const entryCount = view.getUint16(ifdStart, littleEndian);
  for (let i = 0; i < entryCount; i++) {
    const entryOffset = ifdStart + 2 + i * 12;
    if (entryOffset + 12 > tiffEnd) break;

    const tag = view.getUint16(entryOffset, littleEndian);
    if (tag === 0x0112) {
      const type = view.getUint16(entryOffset + 2, littleEndian);
      const count = view.getUint32(entryOffset + 4, littleEndian);
      if (type === 3 && count === 1) {
        const val = view.getUint16(entryOffset + 8, littleEndian);
        if (val >= 1 && val <= 8) {
          return val as ExifOrientation;
        }
      }
      return 1;
    }
  }

  return 1;
}

export function isOrientationSwapped(orientation: ExifOrientation): boolean {
  return orientation >= 5 && orientation <= 8;
}

export function getOrientedDimensions(
  width: number,
  height: number,
  orientation: ExifOrientation
): { width: number; height: number } {
  return isOrientationSwapped(orientation)
    ? { width: height, height: width }
    : { width, height };
}

/**
 * Returns the 2D canvas affine matrix [a, b, c, d, e, f] that maps raw pixel
 * coordinates (0..rawW, 0..rawH) into oriented pixel space (0..outW, 0..outH).
 */
export function getExifCanvasTransform(
  rawWidth: number,
  rawHeight: number,
  orientation: ExifOrientation
): [number, number, number, number, number, number] {
  switch (orientation) {
    case 2:
      return [-1, 0, 0, 1, rawWidth, 0];
    case 3:
      return [-1, 0, 0, -1, rawWidth, rawHeight];
    case 4:
      return [1, 0, 0, -1, 0, rawHeight];
    case 5:
      return [0, 1, 1, 0, 0, 0];
    case 6:
      return [0, 1, -1, 0, rawHeight, 0];
    case 7:
      return [0, -1, -1, 0, rawHeight, rawWidth];
    case 8:
      return [0, -1, 1, 0, 0, rawWidth];
    case 1:
    default:
      return [1, 0, 0, 1, 0, 0];
  }
}
