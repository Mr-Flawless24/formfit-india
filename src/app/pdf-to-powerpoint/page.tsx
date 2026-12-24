import { PdfSeoToolPage } from "@/components/pdf/PdfSeoToolPage";
import { getPdfTool } from "@/lib/pdf/catalog";
import { pageMetadata } from "@/lib/seo";

const tool = getPdfTool("pdf-to-powerpoint");
export const metadata = pageMetadata(tool.title, tool.metaDescription, tool.route, tool.keywords);

export default function PdfToPowerpointPage() {
  return <PdfSeoToolPage toolId="pdf-to-powerpoint" />;
}
