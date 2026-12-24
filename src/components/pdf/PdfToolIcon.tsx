import type { PdfToolSpec } from "@/lib/pdf/catalog";

const INK_ON_LIGHT: Record<string, string> = {
  "jpg-to-pdf": "#A16207",
  "word-to-pdf": "#1D4ED8",
  "powerpoint-to-pdf": "#C2410C",
  "excel-to-pdf": "#15803D",
  "html-to-pdf": "#B45309",
  "pdf-to-jpg": "#A16207",
  "pdf-to-word": "#1D4ED8",
  "pdf-to-powerpoint": "#C2410C",
  "pdf-to-excel": "#15803D",
  "pdf-to-pdfa": "#0369A1",
};

/**
 * Duo-tone directional badge matching the iconic Convert-to-PDF / Convert-from-PDF
 * visual language, calibrated for high contrast on FormFit's midnight-blue surfaces.
 */
export function PdfToolIcon({
  tool,
  size = "md",
}: {
  tool: Pick<PdfToolSpec, "id" | "direction" | "badgeText" | "accentHex">;
  size?: "sm" | "md" | "lg";
}) {
  const dim = size === "lg" ? "h-12 w-12" : size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const isToPdf = tool.direction === "to-pdf";
  const isImage = tool.id === "jpg-to-pdf" || tool.id === "pdf-to-jpg";
  const isHtml = tool.id === "html-to-pdf";
  const inkLight = INK_ON_LIGHT[tool.id] ?? "#0F172A";

  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={`${dim} shrink-0`}
      fill="none"
    >
      {/* Back tile (top-left for to-pdf, bottom-right for from-pdf) */}
      <rect
        x={isToPdf ? 2 : 17}
        y={isToPdf ? 2 : 17}
        width="21"
        height="21"
        rx="4.5"
        fill={isToPdf ? "#F1F5F9" : tool.accentHex}
        fillOpacity={isToPdf ? 0.96 : 0.98}
      />
      {/* Front tile (bottom-right for to-pdf, top-left for from-pdf) */}
      <rect
        x={isToPdf ? 17 : 2}
        y={isToPdf ? 17 : 2}
        width="21"
        height="21"
        rx="4.5"
        fill={isToPdf ? tool.accentHex : "#F1F5F9"}
        fillOpacity={isToPdf ? 0.98 : 0.96}
        stroke="#0B1120"
        strokeWidth="1.4"
      />

      {/* Glyph inside source badge (always rendered on top with zero overlap) */}
      {isImage ? (
        <g transform={isToPdf ? "translate(4.5, 5)" : "translate(19.5, 20)"}>
          <path
            d="M2.5 11.5l3.5-3.8 2.7 2.8 2.7-3.6 3.6 4.6H2.5Z"
            fill={isToPdf ? inkLight : "#0B1120"}
          />
          <circle cx="11.5" cy="4.2" r="1.6" fill={isToPdf ? inkLight : "#0B1120"} />
        </g>
      ) : isHtml ? (
        <g transform="translate(4.5, 4.5)">
          <circle cx="8" cy="8" r="5.3" stroke={inkLight} strokeWidth="1.5" />
          <ellipse cx="8" cy="8" rx="2.4" ry="5.3" stroke={inkLight} strokeWidth="1.2" />
          <path d="M2.8 8h10.4" stroke={inkLight} strokeWidth="1.2" />
        </g>
      ) : (
        <text
          x={isToPdf ? 11.8 : 27.5}
          y={isToPdf ? 16 : 31.3}
          textAnchor="middle"
          fontSize={tool.badgeText.length > 1 ? "9" : "11"}
          fontWeight="800"
          fill={isToPdf ? inkLight : "#0B1120"}
        >
          {tool.badgeText}
        </text>
      )}

      {/* Diagonal conversion arrow inside the destination badge */}
      <g
        transform={isToPdf ? "translate(21.5, 21.5)" : "translate(6.5, 6.5)"}
        stroke={isToPdf ? "#0B1120" : inkLight}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 2l8 8" />
        <path d="M10 4.5V10H4.5" />
      </g>
    </svg>
  );
}
