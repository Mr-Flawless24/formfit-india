import fs from "node:fs";
import path from "node:path";

const SITE_URL = new URL(
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://formfit-india.amplify.app"
);
const INDEXNOW_KEY = (process.env.NEXT_PUBLIC_INDEXNOW_KEY || "").trim();

async function main() {
  if (!INDEXNOW_KEY) {
    console.log(
      "Skipping IndexNow submission: set NEXT_PUBLIC_INDEXNOW_KEY to notify Bing, Yandex, and IndexNow partners automatically."
    );
    return;
  }

  const sitemapPath = path.join(process.cwd(), "public", "sitemap.xml");
  if (!fs.existsSync(sitemapPath)) {
    throw new Error("public/sitemap.xml not found. Run npm run prebuild first.");
  }

  const xml = fs.readFileSync(sitemapPath, "utf8");
  const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (!urlList.length) {
    throw new Error("No URLs found in public/sitemap.xml.");
  }

  const payload = {
    host: SITE_URL.host,
    key: INDEXNOW_KEY,
    keyLocation: `${SITE_URL.origin}/${INDEXNOW_KEY}.txt`,
    urlList,
  };

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`IndexNow submission failed (${res.status}): ${body}`);
  }

  console.log(
    `IndexNow accepted ${urlList.length} URLs for ${SITE_URL.host} (HTTP ${res.status}).`
  );
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
