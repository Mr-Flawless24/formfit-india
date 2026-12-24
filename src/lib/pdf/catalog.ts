export type PdfToolId =
  | "jpg-to-pdf"
  | "word-to-pdf"
  | "powerpoint-to-pdf"
  | "excel-to-pdf"
  | "html-to-pdf"
  | "pdf-to-jpg"
  | "pdf-to-word"
  | "pdf-to-powerpoint"
  | "pdf-to-excel"
  | "pdf-to-pdfa";

export type PdfDirection = "to-pdf" | "from-pdf";

export interface PdfToolFaq {
  question: string;
  answer: string;
}

export interface PdfToolSpec {
  id: PdfToolId;
  direction: PdfDirection;
  route: string;
  shortLabel: string;
  badgeText: string;
  accentHex: string;
  tintBg: string;
  title: string;
  metaDescription: string;
  keywords: string[];
  h1: string;
  eyebrow: string;
  intro: string;
  accept: string;
  multiple: boolean;
  outputLabel: string;
  sampleLabel: string;
  howToSteps: string[];
  highlights: Array<{ title: string; detail: string }>;
  faqs: PdfToolFaq[];
  relatedToolIds: PdfToolId[];
  relatedAppLinks: Array<{ href: string; label: string }>;
}

export const PDF_TOOLS: PdfToolSpec[] = [
  {
    id: "jpg-to-pdf",
    direction: "to-pdf",
    route: "/jpg-to-pdf/",
    shortLabel: "JPG to PDF",
    badgeText: "JPG",
    accentHex: "#EAB308",
    tintBg: "rgba(234, 179, 8, 0.14)",
    title: "JPG to PDF Converter Online Free",
    metaDescription:
      "Convert JPG, PNG, or WebP images into a multi-page PDF in your browser. Reorder pages, pick A4 or Letter, and set size limits with zero uploads.",
    keywords: [
      "jpg to pdf",
      "image to pdf converter",
      "png to pdf",
      "merge photos to pdf",
      "convert jpg to pdf online free",
      "photo to pdf under 200kb",
    ],
    h1: "JPG to PDF Converter — Combine Photos into One Clean PDF",
    eyebrow: "Convert to PDF • Multi-Image Reorder • Zero Server Uploads",
    intro:
      "Turn one or more JPG, JPEG, PNG, or WebP images into a sharp, properly oriented PDF document directly inside your browser. Reorder pages, choose A4, Letter, or Auto page size, set margins, and optionally compress each image for portal upload limits.",
    accept: "image/jpeg,image/png,image/webp,image/gif,image/bmp,image/*",
    multiple: true,
    outputLabel: "PDF Document (.pdf)",
    sampleLabel: "Load Sample Images",
    howToSteps: [
      "Drop or select one or more JPG, PNG, or WebP images from your phone or computer.",
      "Reorder pages using Move Up / Move Down, then choose page size (Auto, A4, or Letter), orientation, margins, and image quality.",
      "Click Convert to PDF and download your merged PDF instantly — no watermark, no account, zero server uploads.",
    ],
    highlights: [
      {
        title: "Automatic EXIF Rotation Fix",
        detail: "Reads mobile camera orientation tags so portrait selfies and document scans never land sideways in your PDF.",
      },
      {
        title: "Exact Portal File-Size Control",
        detail: "Adjust JPEG quality or cap page image dimensions to hit strict 100 KB, 200 KB, or 500 KB exam and visa PDF limits.",
      },
      {
        title: "Single Merged or Individual PDFs",
        detail: "Combine certificates and marksheets into one ordered PDF dossier or keep each image on its own clean A4 page.",
      },
    ],
    faqs: [
      {
        question: "Can I merge multiple JPG and PNG files into one PDF for exam forms?",
        answer:
          "Yes. Select all your JPG, PNG, or WebP images at once, reorder them in the queue, and export a single multi-page PDF locally in your browser with zero uploads.",
      },
      {
        question: "How do I keep a JPG-to-PDF file small (under 200 KB or 500 KB)?",
        answer:
          "Lower the Image Quality slider (e.g. 55–75%) and enable the A4/compact max-dimension option before converting. You can inspect the exact resulting KB immediately after export.",
      },
      {
        question: "Are my ID cards or certificates uploaded to any server?",
        answer:
          "No. Every image decode, resize, and PDF page assembly runs 100% locally in browser memory using HTML5 Canvas and pure JavaScript.",
      },
    ],
    relatedToolIds: ["pdf-to-jpg", "pdf-to-pdfa", "word-to-pdf", "html-to-pdf"],
    relatedAppLinks: [
      { href: "/compress-image/", label: "Compress Image in KB →" },
      { href: "/bulk-image-resizer-in-kb/", label: "Bulk Image Resizer →" },
    ],
  },
  {
    id: "word-to-pdf",
    direction: "to-pdf",
    route: "/word-to-pdf/",
    shortLabel: "WORD to PDF",
    badgeText: "W",
    accentHex: "#3B82F6",
    tintBg: "rgba(59, 130, 246, 0.16)",
    title: "Word to PDF Converter (DOCX to PDF)",
    metaDescription:
      "Convert Word DOCX files to clean paginated PDFs locally in your browser. Preview headings, lists, and tables, or print to vector PDF with zero uploads.",
    keywords: [
      "word to pdf",
      "docx to pdf",
      "convert word to pdf free",
      "doc to pdf converter",
      "private word to pdf",
    ],
    h1: "Word to PDF Converter — Export DOCX Files Privately",
    eyebrow: "Convert to PDF • DOCX Parser • Zero Server Uploads",
    intro:
      "Convert Microsoft Word (.docx) resumes, application letters, and reports into clean A4 or Letter PDF files right inside your browser. Review the live formatted preview, download a paginated PDF directly, or open your browser's vector Print-to-PDF dialog for custom CSS typography.",
    accept: ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    multiple: false,
    outputLabel: "PDF Document (.pdf)",
    sampleLabel: "Load Sample DOCX",
    howToSteps: [
      "Upload any modern Word (.docx) document from your computer or phone.",
      "Review the extracted headings, paragraphs, lists, and tables in the live preview panel and pick A4 or Letter layout.",
      "Click Convert to PDF to save a paginated PDF file instantly, or use Print / Save Vector PDF for native browser font rendering.",
    ],
    highlights: [
      {
        title: "Privacy-First Resume & Letter Conversion",
        detail: "Resumes, offer letters, and government affidavits never leave your device — parsed in-memory without third-party servers.",
      },
      {
        title: "Structured Headings, Lists & Tables",
        detail: "Preserves semantic hierarchy (H1–H3, bullet/numbered lists, bold labels, and basic data tables) cleanly across automatic page breaks.",
      },
      {
        title: "Native Vector Print Fallback",
        detail: "Need complex fonts or exact script shaping? Click Print / Save Vector PDF directly from the styled preview at full vector sharpness.",
      },
    ],
    faqs: [
      {
        question: "Does this support .docx files created in Google Docs or LibreOffice?",
        answer:
          "Yes. Standard Office Open XML (.docx) files exported from Microsoft Word, Google Docs, Apple Pages, and LibreOffice Writer work cleanly.",
      },
      {
        question: "Why does the direct PDF export note complex fonts or legacy .doc files?",
        answer:
          "Legacy binary .doc files should be re-saved as .docx first. For heavy custom fonts, complex multi-column layouts, or non-Latin scripts (Hindi/Devanagari), use the built-in Print / Save Vector PDF button so your OS renders every glyph accurately.",
      },
    ],
    relatedToolIds: ["pdf-to-word", "jpg-to-pdf", "excel-to-pdf", "pdf-to-pdfa"],
    relatedAppLinks: [
      { href: "/resize-image-to-100kb/", label: "Resize Image to 100 KB →" },
      { href: "/sheet-workspace/", label: "Photo + Signature Sheet →" },
    ],
  },
  {
    id: "powerpoint-to-pdf",
    direction: "to-pdf",
    route: "/powerpoint-to-pdf/",
    shortLabel: "POWERPOINT to PDF",
    badgeText: "P",
    accentHex: "#F97316",
    tintBg: "rgba(249, 115, 22, 0.16)",
    title: "PowerPoint to PDF Converter (PPTX)",
    metaDescription:
      "Convert PowerPoint PPTX slide decks to landscape PDF handouts locally in your browser. Extracts slide text, backgrounds, and images with zero uploads.",
    keywords: [
      "powerpoint to pdf",
      "pptx to pdf",
      "convert slides to pdf",
      "ppt to pdf online free",
      "presentation to pdf",
    ],
    h1: "PowerPoint to PDF Converter — Turn PPTX Slides into PDF",
    eyebrow: "Convert to PDF • Widescreen 16:9 Slides • Zero Uploads",
    intro:
      "Turn PowerPoint (.pptx) presentations into portable, print-ready landscape PDF slide decks directly in your browser. Each slide's title, bullets, shapes, and embedded media are rendered cleanly onto crisp PDF pages without uploading confidential decks anywhere.",
    accept: ".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation",
    multiple: false,
    outputLabel: "PDF Slide Deck (.pdf)",
    sampleLabel: "Load Sample PPTX",
    howToSteps: [
      "Select or drop a PowerPoint (.pptx) presentation.",
      "Choose slide render resolution (1× Fast, 1.5× Crisp, or 2× Print HD) and page margin style.",
      "Preview every parsed slide and click Convert to PDF to download your finished presentation deck.",
    ],
    highlights: [
      {
        title: "Slide Media & Text Extraction",
        detail: "Unpacks OOXML slide XML and embedded images directly inside your browser to render clean 16:9 slide pages.",
      },
      {
        title: "Confidential Deck Privacy",
        detail: "Pitch decks, lecture notes, and internal reports stay 100% inside browser memory with zero cloud transmission.",
      },
      {
        title: "Instant Slide Thumbnail Preview",
        detail: "Inspect slide count, titles, and extracted text before exporting to PDF.",
      },
    ],
    faqs: [
      {
        question: "Can I convert Google Slides or Keynote decks with this tool?",
        answer:
          "Yes — first export your presentation as PowerPoint (.pptx) from Google Slides or Keynote, then convert it directly to PDF here.",
      },
      {
        question: "Are PowerPoint animations and transitions included in PDF?",
        answer:
          "PDF is a static page format, so each slide is exported as its clean final visual state containing its text and embedded images.",
      },
    ],
    relatedToolIds: ["pdf-to-powerpoint", "word-to-pdf", "jpg-to-pdf", "excel-to-pdf"],
    relatedAppLinks: [
      { href: "/sheet-workspace/", label: "16:9 Sheet Workspace →" },
      { href: "/compress-image/", label: "Compress Slide Images →" },
    ],
  },
  {
    id: "excel-to-pdf",
    direction: "to-pdf",
    route: "/excel-to-pdf/",
    shortLabel: "EXCEL to PDF",
    badgeText: "X",
    accentHex: "#22C55E",
    tintBg: "rgba(34, 197, 94, 0.15)",
    title: "Excel to PDF Converter (XLSX / CSV)",
    metaDescription:
      "Convert Excel XLSX, XLS, and CSV spreadsheets to clean paginated PDF tables in your browser. Choose sheets, orientation, and gridlines with zero uploads.",
    keywords: [
      "excel to pdf",
      "xlsx to pdf",
      "csv to pdf converter",
      "convert spreadsheet to pdf",
      "xls to pdf free",
    ],
    h1: "Excel to PDF Converter — Export XLSX & CSV Sheets as Clean PDFs",
    eyebrow: "Convert to PDF • Multi-Sheet Tables • Repeating Headers",
    intro:
      "Turn Excel workbooks (.xlsx, .xls) and CSV data files into clean, easy-to-read PDF tables privately inside your browser. Choose individual sheets or all sheets, switch between Landscape and Portrait A4/Letter, toggle gridlines, and repeat table headers automatically on every page.",
    accept: ".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv",
    multiple: false,
    outputLabel: "PDF Table Report (.pdf)",
    sampleLabel: "Load Sample XLSX",
    howToSteps: [
      "Upload an Excel workbook (.xlsx, .xls) or comma-separated (.csv) file.",
      "Select which worksheet(s) to include, pick Landscape or Portrait orientation, and choose A4 or Letter paper.",
      "Preview the table rows and click Convert to PDF to export a crisp paginated PDF report.",
    ],
    highlights: [
      {
        title: "Automatic Column Sizing & Header Repeat",
        detail: "Calculates proportional column widths from cell content and repeats the header row cleanly on multi-page tables.",
      },
      {
        title: "Multi-Sheet Workbook Support",
        detail: "Inspect sheet names and row/column counts immediately, then export one specific tab or every sheet combined.",
      },
      {
        title: "Financial & Payroll Data Stays Local",
        detail: "Invoices, attendance sheets, and bank statements are processed strictly in browser RAM — never uploaded.",
      },
    ],
    faqs: [
      {
        question: "Which orientation works best for wide Excel spreadsheets?",
        answer:
          "Landscape A4 or Letter gives wide tables significantly more horizontal breathing room and keeps column text readable without excessive wrapping.",
      },
      {
        question: "Does this support CSV files exported from banking or exam portals?",
        answer:
          "Yes. Standard UTF-8 CSV files, modern .xlsx workbooks, and legacy .xls spreadsheets are supported directly.",
      },
    ],
    relatedToolIds: ["pdf-to-excel", "word-to-pdf", "html-to-pdf", "pdf-to-pdfa"],
    relatedAppLinks: [
      { href: "/resize-image-to-200kb/", label: "Resize Scan to 200 KB →" },
      { href: "/compress-image/", label: "Image Compressor in KB →" },
    ],
  },
  {
    id: "html-to-pdf",
    direction: "to-pdf",
    route: "/html-to-pdf/",
    shortLabel: "HTML to PDF",
    badgeText: "<>",
    accentHex: "#F59E0B",
    tintBg: "rgba(245, 158, 11, 0.15)",
    title: "HTML to PDF Converter Online Free",
    metaDescription:
      "Convert HTML code or .html files to clean paginated PDFs inside a safe browser sandbox. Live preview, A4 or Letter pages, and native vector Print-to-PDF.",
    keywords: [
      "html to pdf",
      "convert html to pdf free",
      "webpage to pdf",
      "html code to pdf",
      "save html as pdf",
    ],
    h1: "HTML to PDF Converter — Safe Live Preview & Instant PDF Export",
    eyebrow: "Convert to PDF • Sandboxed Preview • Zero Script Execution",
    intro:
      "Paste HTML markup or upload an .html/.htm file to preview it inside a script-disabled sandbox and export a clean paginated A4 or Letter PDF directly in your browser. Use Print / Save Vector PDF whenever you need full CSS flexbox, grid, or custom font fidelity.",
    accept: ".html,.htm,text/html",
    multiple: false,
    outputLabel: "PDF Document (.pdf)",
    sampleLabel: "Load Sample HTML",
    howToSteps: [
      "Upload an .html/.htm file or paste your HTML markup directly into the editor box.",
      "Verify the rendered content inside the sandboxed preview pane and pick A4 or Letter page settings.",
      "Click Convert to PDF for an instant downloadable PDF, or Print / Save Vector PDF for exact CSS layout.",
    ],
    highlights: [
      {
        title: "Script-Free Sandbox Security",
        detail: "Preview iframes disable JavaScript execution and sanitize inline handlers so untrusted HTML files cannot run scripts.",
      },
      {
        title: "Instant Code Editor + File Upload",
        detail: "Tweak headings, invoice details, or CSS right in the browser and re-export immediately without reloading.",
      },
      {
        title: "Direct PDF + Browser Vector Print",
        detail: "Download a multi-page PDF via pure JavaScript or invoke the native browser PDF printer for pixel-accurate CSS.",
      },
    ],
    faqs: [
      {
        question: "Can I convert an HTML invoice or receipt template into a PDF?",
        answer:
          "Yes. Upload the .html file or paste its markup, review the preview, and export cleanly to A4 or Letter PDF with zero server uploads.",
      },
      {
        question: "Why does HTML-to-PDF block <script> tags?",
        answer:
          "Scripts are stripped inside the preview sandbox to protect your browser against XSS or accidental external requests from downloaded HTML files.",
      },
    ],
    relatedToolIds: ["word-to-pdf", "jpg-to-pdf", "pdf-to-pdfa", "excel-to-pdf"],
    relatedAppLinks: [
      { href: "/compress-image/", label: "Optimize Embedded Images →" },
      { href: "/guides/", label: "Preparation Guides →" },
    ],
  },
  {
    id: "pdf-to-jpg",
    direction: "from-pdf",
    route: "/pdf-to-jpg/",
    shortLabel: "PDF to JPG",
    badgeText: "JPG",
    accentHex: "#FACC15",
    tintBg: "rgba(250, 204, 21, 0.14)",
    title: "PDF to JPG Converter (High DPI & ZIP)",
    metaDescription:
      "Convert PDF pages to sharp JPG, PNG, or WebP images locally using Mozilla PDF.js. Pick DPI, set Max KB per page, preview thumbnails, and download ZIP.",
    keywords: [
      "pdf to jpg",
      "pdf to image converter",
      "convert pdf to jpg high quality",
      "pdf to png",
      "pdf to jpg under 100kb",
    ],
    h1: "PDF to JPG Converter — Export Every Page as Sharp Images",
    eyebrow: "Convert from PDF • Mozilla PDF.js • ZIP & Exact KB Support",
    intro:
      "Render every page (or a custom page range) of any PDF into crisp JPG, PNG, or WebP images directly in your browser using Mozilla PDF.js. Choose DPI scale, tune JPEG quality or optional Max KB per page, inspect each thumbnail, and download individually or as a single ZIP archive.",
    accept: "application/pdf,.pdf",
    multiple: false,
    outputLabel: "JPG / PNG / WebP Images (.zip)",
    sampleLabel: "Load Sample PDF",
    howToSteps: [
      "Drop or choose a PDF document (up to any multi-page file your browser memory supports).",
      "Select output format (JPG, PNG, or WebP), DPI scale (1× to 3×), quality, and optional page range or Max KB limit.",
      "Click Convert from PDF to preview every rendered page thumbnail and download individually or as one ZIP file.",
    ],
    highlights: [
      {
        title: "Same-Origin Mozilla PDF.js Rendering",
        detail: "The PDF.js worker runs locally from this site — zero CDN leaks and zero document uploads to external servers.",
      },
      {
        title: "Optional Max KB Cap Per Page",
        detail: "Need each extracted page under 100 KB or 200 KB for a government portal? Enter a Max KB limit and binary-search tuning runs automatically.",
      },
      {
        title: "One-Click ZIP Download",
        detail: "Export multi-page PDFs into neatly numbered images packaged in a single instant ZIP archive.",
      },
    ],
    faqs: [
      {
        question: "How do I convert a single PDF page to a high-resolution JPG?",
        answer:
          "Enter the page number or range (for example 1 or 2-4), choose 2× Print HD or 3× Ultra scale, and convert — only those pages are rendered.",
      },
      {
        question: "Can I resize the exported JPG further for passport or exam rules?",
        answer:
          "Yes. Set a Max KB target right here, or open the downloaded image in FormFit's Image Resizer in KB for exact pixel and cm @ DPI cropping.",
      },
    ],
    relatedToolIds: ["jpg-to-pdf", "pdf-to-word", "pdf-to-powerpoint", "pdf-to-pdfa"],
    relatedAppLinks: [
      { href: "/image-resizer-in-kb/", label: "Image Resizer in KB →" },
      { href: "/resize-image-to-100kb/", label: "Resize JPG to 100 KB →" },
    ],
  },
  {
    id: "pdf-to-word",
    direction: "from-pdf",
    route: "/pdf-to-word/",
    shortLabel: "PDF to WORD",
    badgeText: "W",
    accentHex: "#60A5FA",
    tintBg: "rgba(96, 165, 250, 0.16)",
    title: "PDF to Word Converter (PDF to DOCX)",
    metaDescription:
      "Convert PDF files into editable Microsoft Word DOCX documents locally in your browser. Detects headings, paragraphs, and scanned pages with zero uploads.",
    keywords: [
      "pdf to word",
      "pdf to docx converter",
      "convert pdf to word free",
      "editable word from pdf",
      "private pdf to word",
    ],
    h1: "PDF to Word Converter — Turn PDFs into Editable DOCX Files",
    eyebrow: "Convert from PDF • Editable DOCX Output • Zero Uploads",
    intro:
      "Extract text lines, headings, paragraphs, and page breaks from any PDF into a valid Microsoft Word (.docx) file privately in your browser. For image-only scanned PDFs with no selectable text layer, FormFit automatically embeds crisp page snapshots into the Word document so nothing is lost.",
    accept: "application/pdf,.pdf",
    multiple: false,
    outputLabel: "Word Document (.docx)",
    sampleLabel: "Load Sample PDF",
    howToSteps: [
      "Upload any text-based or scanned PDF file from your device.",
      "Optionally specify a page range or toggle scanned-page image fallback for visual fidelity.",
      "Click Convert to DOCX to extract structured paragraphs and download an editable Microsoft Word file immediately.",
    ],
    highlights: [
      {
        title: "Smart Heading & Line Reconstruction",
        detail: "Groups positioned PDF.js text fragments by Y-baseline and detects larger fonts as Word headings automatically.",
      },
      {
        title: "Graceful Scanned-PDF Fallback",
        detail: "When a page contains no embedded text layer, it embeds a sharp rendered image inside the .docx instead of outputting a blank page.",
      },
      {
        title: "Compatible With Word, Docs & LibreOffice",
        detail: "Outputs genuine Office Open XML (.docx) archives ready to edit in Microsoft Word, Google Docs, or LibreOffice Writer.",
      },
    ],
    faqs: [
      {
        question: "Will the text inside the converted Word file be editable?",
        answer:
          "Yes, for any PDF with selectable text. Scanned image-only PDFs require OCR to turn pixels into editable characters; this tool embeds their page images cleanly so layout is preserved.",
      },
      {
        question: "Are confidential contracts or resumes uploaded for conversion?",
        answer:
          "Never. Both PDF parsing and .docx packaging happen completely inside your browser memory.",
      },
    ],
    relatedToolIds: ["word-to-pdf", "pdf-to-excel", "pdf-to-powerpoint", "pdf-to-pdfa"],
    relatedAppLinks: [
      { href: "/compress-image/", label: "Compress Document Scans →" },
      { href: "/guides/", label: "Document Prep Guides →" },
    ],
  },
  {
    id: "pdf-to-powerpoint",
    direction: "from-pdf",
    route: "/pdf-to-powerpoint/",
    shortLabel: "PDF to POWERPOINT",
    badgeText: "P",
    accentHex: "#FB923C",
    tintBg: "rgba(251, 146, 60, 0.16)",
    title: "PDF to PowerPoint Converter (PPTX)",
    metaDescription:
      "Convert PDF pages into a PowerPoint PPTX deck in your browser. Keeps exact slide layout and copies PDF text into speaker notes with zero uploads.",
    keywords: [
      "pdf to powerpoint",
      "pdf to pptx",
      "convert pdf to ppt free",
      "pdf slides to powerpoint",
      "pdf to presentation",
    ],
    h1: "PDF to PowerPoint Converter — Build PPTX Decks from Any PDF",
    eyebrow: "Convert from PDF • Layout-Preserving Slides • Speaker Notes",
    intro:
      "Turn multi-page PDF reports or exported slide decks back into genuine PowerPoint (.pptx) presentations locally in your browser. Every PDF page is rendered at high resolution onto a matching slide, and its selectable text is copied into speaker notes for quick copy-pasting.",
    accept: "application/pdf,.pdf",
    multiple: false,
    outputLabel: "PowerPoint Deck (.pptx)",
    sampleLabel: "Load Sample PDF",
    howToSteps: [
      "Upload any PDF file or exported presentation handout.",
      "Pick slide quality (1.5× Crisp or 2× Print HD) and optional page range.",
      "Click Convert to PPTX to download a valid PowerPoint presentation ready for PowerPoint, Google Slides, or Keynote.",
    ],
    highlights: [
      {
        title: "Pixel-Accurate Slide Fidelity",
        detail: "Complex charts, equations, diagrams, and branding render identically to the original PDF page.",
      },
      {
        title: "Automatic Speaker Notes Extraction",
        detail: "Selectable PDF text is extracted into each slide's speaker notes pane so you can copy, search, or present easily.",
      },
      {
        title: "Aspect-Matched Slide Dimensions",
        detail: "Automatically preserves landscape 16:9 or portrait dimensions cleanly without stretching your PDF pages.",
      },
    ],
    faqs: [
      {
        question: "Can I open the downloaded .pptx in Google Slides or LibreOffice Impress?",
        answer:
          "Yes. The generated file is a standard OOXML (.pptx) presentation compatible with Microsoft PowerPoint, Google Slides, Keynote, and LibreOffice Impress.",
      },
      {
        question: "Is there any watermark added to slides?",
        answer:
          "Zero watermarks, zero page limits imposed by a server, and zero uploads.",
      },
    ],
    relatedToolIds: ["powerpoint-to-pdf", "pdf-to-jpg", "pdf-to-word", "pdf-to-pdfa"],
    relatedAppLinks: [
      { href: "/sheet-workspace/", label: "16:9 Multi-Image Studio →" },
      { href: "/jpg-png-webp-resizer-in-kb/", label: "JPG / PNG / WebP Resizer →" },
    ],
  },
  {
    id: "pdf-to-excel",
    direction: "from-pdf",
    route: "/pdf-to-excel/",
    shortLabel: "PDF to EXCEL",
    badgeText: "X",
    accentHex: "#4ADE80",
    tintBg: "rgba(74, 222, 128, 0.14)",
    title: "PDF to Excel Converter (XLSX / CSV)",
    metaDescription:
      "Extract PDF tables into editable Excel XLSX workbooks and CSV locally in your browser. Clusters rows and columns accurately with zero server uploads.",
    keywords: [
      "pdf to excel",
      "pdf to xlsx",
      "extract table from pdf to excel",
      "pdf to csv converter",
      "bank statement pdf to excel",
    ],
    h1: "PDF to Excel Converter — Extract Tables to XLSX & CSV Privately",
    eyebrow: "Convert from PDF • Multi-Sheet XLSX • Bank & Invoice Safe",
    intro:
      "Extract structured tables, statements, and lists from text-based PDFs directly into multi-sheet Excel (.xlsx) workbooks or CSV previews inside your browser. Coordinates are clustered by row baseline and column alignment so financial records never need to be uploaded anywhere.",
    accept: "application/pdf,.pdf",
    multiple: false,
    outputLabel: "Excel Workbook (.xlsx)",
    sampleLabel: "Load Sample PDF",
    howToSteps: [
      "Upload a text-based PDF containing tables, invoices, marksheets, or statements.",
      "Review the detected sheet preview directly in the workspace (one worksheet per PDF page).",
      "Click Convert to XLSX to download a multi-sheet Excel workbook or export CSV immediately.",
    ],
    highlights: [
      {
        title: "Coordinate-Based Row & Column Clustering",
        detail: "Reads exact X/Y PDF text positions to separate table columns reliably instead of dumping everything into one cell.",
      },
      {
        title: "Interactive Preview Before Export",
        detail: "Inspect extracted rows right in the browser before downloading your .xlsx workbook or .csv snapshot.",
      },
      {
        title: "Zero Exposure for Sensitive Statements",
        detail: "Bank statements, payslips, and GST invoices remain strictly on your device in local memory.",
      },
    ],
    faqs: [
      {
        question: "Why does a scanned PDF table return empty cells?",
        answer:
          "Scanned image PDFs have no embedded text coordinates. Run OCR first on scanned images, or use PDF to JPG to inspect and crop the table pages.",
      },
      {
        question: "Does each PDF page become its own Excel sheet?",
        answer:
          "Yes — each converted PDF page is placed on its own clearly named tab (Page 1, Page 2, etc.) inside one downloadable .xlsx workbook.",
      },
    ],
    relatedToolIds: ["excel-to-pdf", "pdf-to-word", "pdf-to-jpg", "pdf-to-pdfa"],
    relatedAppLinks: [
      { href: "/compress-image/", label: "Compress Scanned Receipts →" },
      { href: "/resize-image-to-200kb/", label: "Resize Scan to 200 KB →" },
    ],
  },
  {
    id: "pdf-to-pdfa",
    direction: "from-pdf",
    route: "/pdf-to-pdfa/",
    shortLabel: "PDF to PDF/A",
    badgeText: "/A",
    accentHex: "#38BDF8",
    tintBg: "rgba(56, 189, 248, 0.16)",
    title: "PDF to PDF/A Converter (PDF/A-2b)",
    metaDescription:
      "Convert PDFs to PDF/A-2b archival packages in your browser with XMP metadata, valid sRGB ICC OutputIntent, and optional font-safe raster flattening.",
    keywords: [
      "pdf to pdf/a",
      "pdf to pdfa converter",
      "pdfa-2b converter free",
      "archival pdf converter",
      "convert pdf to pdf/a online",
    ],
    h1: "PDF to PDF/A Converter — Create Archival PDF/A-2b Documents",
    eyebrow: "Convert from PDF • PDF/A-2b XMP + sRGB ICC • Zero Uploads",
    intro:
      "Prepare PDF documents for long-term archiving directly inside your browser. Embeds PDF/A-2b XMP identification metadata, a standards-compliant sRGB IEC61966-2.1 ICC OutputIntent profile, marked structure info, and strips interactive JavaScript actions — with an optional font-safe page-flatten mode.",
    accept: "application/pdf,.pdf",
    multiple: false,
    outputLabel: "PDF/A-2b Archive (.pdf)",
    sampleLabel: "Load Sample PDF",
    howToSteps: [
      "Upload any PDF document you want to package for archival submission.",
      "Choose Font-Safe Raster Archival (flattens pages into self-contained sRGB images with zero missing fonts) or Structure-Preserving Metadata mode.",
      "Click Convert to PDF/A and review the archival compliance checklist before downloading.",
    ],
    highlights: [
      {
        title: "Real sRGB ICC v2.1 OutputIntent",
        detail: "Embeds a valid binary sRGB IEC61966-2.1 ICC profile inside /OutputIntents as required by PDF/A-2b color rules.",
      },
      {
        title: "Standards XMP Metadata Packet",
        detail: "Writes pdfaid:part=2, pdfaid:conformance=B, dc:title, and creation timestamps directly into the PDF catalog /Metadata stream.",
      },
      {
        title: "Interactive Content Sanitized",
        detail: "Removes /OpenAction and /AA scripting dictionaries so archived files remain safe and deterministic across viewers.",
      },
    ],
    faqs: [
      {
        question: "What is the difference between Font-Safe Flatten and Structure-Preserving mode?",
        answer:
          "Font-Safe Flatten renders each page to high-resolution device-independent sRGB pixels inside a clean PDF/A-2b file, eliminating unembedded-font failures. Structure-Preserving mode keeps original vector text and objects while adding PDF/A-2b XMP and sRGB OutputIntent metadata.",
      },
      {
        question: "Does this guarantee passing strict court or government veraPDF checks?",
        answer:
          "Browser-based conversion adds valid PDF/A-2b XMP metadata, sRGB OutputIntent, and strips actions. For legally mandated compliance submissions, validate the output with veraPDF or Adobe Preflight before final filing.",
      },
    ],
    relatedToolIds: ["jpg-to-pdf", "word-to-pdf", "pdf-to-jpg", "pdf-to-word"],
    relatedAppLinks: [
      { href: "/privacy/", label: "Privacy Policy →" },
      { href: "/guides/", label: "Document Prep Guides →" },
    ],
  },
];

export const PDF_TO_TOOLS = PDF_TOOLS.filter((t) => t.direction === "to-pdf");
export const PDF_FROM_TOOLS = PDF_TOOLS.filter((t) => t.direction === "from-pdf");

export function getPdfTool(id: PdfToolId): PdfToolSpec {
  const found = PDF_TOOLS.find((t) => t.id === id);
  if (!found) throw new Error(`Unknown PDF tool: ${id}`);
  return found;
}
