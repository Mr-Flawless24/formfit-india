const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://formfit-india.amplify.app";
const parsedUrl = new URL(configuredUrl);
if (!["https:", "http:"].includes(parsedUrl.protocol) || parsedUrl.username || parsedUrl.password || parsedUrl.pathname !== "/" || parsedUrl.search || parsedUrl.hash) {
  throw new Error("NEXT_PUBLIC_SITE_URL must be an HTTP(S) origin without a path, query, or credentials.");
}
export const SITE_URL = parsedUrl.origin;
