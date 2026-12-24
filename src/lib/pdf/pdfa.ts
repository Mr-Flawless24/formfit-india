/**
 * Constructs a compact, standards-compliant ICC v2.1 sRGB display profile
 * (IEC 61966-2.1 primaries, D50 white point, 2.2-gamma TRC curves) for
 * embedding inside PDF/A-2b OutputIntents without shipping a large external binary.
 */
function writeAscii(buf: Uint8Array, offset: number, str: string): void {
  for (let i = 0; i < str.length; i++) {
    buf[offset + i] = str.charCodeAt(i) & 0x7f;
  }
}

function writeU32(buf: Uint8Array, offset: number, val: number): void {
  const v = val >>> 0;
  buf[offset] = (v >>> 24) & 0xff;
  buf[offset + 1] = (v >>> 16) & 0xff;
  buf[offset + 2] = (v >>> 8) & 0xff;
  buf[offset + 3] = v & 0xff;
}

function writeS15Fixed16(buf: Uint8Array, offset: number, val: number): void {
  const fixed = Math.round(val * 65536);
  writeU32(buf, offset, fixed);
}

function xyzTag(x: number, y: number, z: number): Uint8Array {
  const b = new Uint8Array(20);
  writeAscii(b, 0, "XYZ ");
  writeS15Fixed16(b, 8, x);
  writeS15Fixed16(b, 12, y);
  writeS15Fixed16(b, 16, z);
  return b;
}

function gammaCurvTag(gamma: number): Uint8Array {
  const b = new Uint8Array(16);
  writeAscii(b, 0, "curv");
  writeU32(b, 8, 1); // count = 1 => u8Fixed8 gamma
  const u8f8 = Math.round(gamma * 256) & 0xffff;
  b[12] = (u8f8 >>> 8) & 0xff;
  b[13] = u8f8 & 0xff;
  return b;
}

function descTag(text: string): Uint8Array {
  const asciiLen = text.length + 1;
  const total = 12 + asciiLen + 4 + 4 + 4 + 2 + 1 + 67;
  const padded = Math.ceil(total / 4) * 4;
  const b = new Uint8Array(padded);
  writeAscii(b, 0, "desc");
  writeU32(b, 8, asciiLen);
  writeAscii(b, 12, text);
  return b;
}

function textTag(text: string): Uint8Array {
  const total = 8 + text.length + 1;
  const padded = Math.ceil(total / 4) * 4;
  const b = new Uint8Array(padded);
  writeAscii(b, 0, "text");
  writeAscii(b, 8, text);
  return b;
}

export function buildMinimalSrgbIccProfile(): Uint8Array {
  const tags: Array<[string, Uint8Array]> = [
    ["desc", descTag("sRGB IEC61966-2.1")],
    ["cprt", textTag("Public Domain")],
    // D50 PCS illuminant
    ["wtpt", xyzTag(0.9642, 1.0, 0.8249)],
    // sRGB primaries adapted to D50
    ["rXYZ", xyzTag(0.4361, 0.2225, 0.0139)],
    ["gXYZ", xyzTag(0.3851, 0.7169, 0.0971)],
    ["bXYZ", xyzTag(0.1431, 0.0606, 0.7141)],
    ["rTRC", gammaCurvTag(2.2)],
    ["gTRC", gammaCurvTag(2.2)],
    ["bTRC", gammaCurvTag(2.2)],
  ];

  const headerSize = 128;
  const tagTableSize = 4 + tags.length * 12;
  let dataOffset = headerSize + tagTableSize;
  const totalSize = dataOffset + tags.reduce((sum, [, d]) => sum + d.length, 0);

  const out = new Uint8Array(totalSize);
  writeU32(out, 0, totalSize); // Profile size
  writeAscii(out, 4, "FFI "); // Preferred CMM
  out[8] = 2; // Version 2.1.0
  out[9] = 0x10;
  writeAscii(out, 12, "mntr"); // Display device class
  writeAscii(out, 16, "RGB "); // Color space
  writeAscii(out, 20, "XYZ "); // PCS
  // Date: 2026-12-24 00:00:00
  out[24] = (2026 >>> 8) & 0xff;
  out[25] = 2026 & 0xff;
  out[27] = 12;
  out[29] = 24;
  writeAscii(out, 36, "acsp"); // Required ICC signature
  writeAscii(out, 40, "APPL");
  // Rendering intent: perceptual (0)
  writeS15Fixed16(out, 68, 0.9642); // PCS illuminant X
  writeS15Fixed16(out, 72, 1.0); // Y
  writeS15Fixed16(out, 76, 0.8249); // Z

  writeU32(out, headerSize, tags.length);
  tags.forEach(([sig, data], i) => {
    const entryOffset = headerSize + 4 + i * 12;
    writeAscii(out, entryOffset, sig);
    writeU32(out, entryOffset + 4, dataOffset);
    writeU32(out, entryOffset + 8, data.length);
    out.set(data, dataOffset);
    dataOffset += data.length;
  });

  return out;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildPdfAXmpMetadata(title: string, isoDate = new Date().toISOString()): string {
  const safeTitle = escapeXml(title || "Archived Document");
  const safeDate = escapeXml(isoDate);
  return `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about=""
      xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/"
      xmlns:dc="http://purl.org/dc/elements/1.1/"
      xmlns:xmp="http://ns.adobe.com/xap/1.0/"
      xmlns:pdf="http://ns.adobe.com/pdf/1.3/">
      <pdfaid:part>2</pdfaid:part>
      <pdfaid:conformance>B</pdfaid:conformance>
      <dc:format>application/pdf</dc:format>
      <dc:title>
        <rdf:Alt>
          <rdf:li xml:lang="x-default">${safeTitle}</rdf:li>
        </rdf:Alt>
      </dc:title>
      <dc:creator>
        <rdf:Seq>
          <rdf:li>FormFit India</rdf:li>
        </rdf:Seq>
      </dc:creator>
      <xmp:CreatorTool>FormFit India PDF/A-2b Converter</xmp:CreatorTool>
      <xmp:CreateDate>${safeDate}</xmp:CreateDate>
      <xmp:ModifyDate>${safeDate}</xmp:ModifyDate>
      <pdf:Producer>FormFit India (pdf-lib)</pdf:Producer>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
}
