import { PdfSeoToolPage } from "@/components/pdf/PdfSeoToolPage";
import { getPdfTool } from "@/lib/pdf/catalog";
import { pageMetadata } from "@/lib/seo";

const tool = getPdfTool("powerpoint-to-pdf");
export const metadata = pageMetadata(tool.title, tool.metaDescription, tool.route, tool.keywords);

export default function PowerpointToPdfPage() {
  return <PdfSeoToolPage toolId="powerpoint-to-pdf" />;
}
