import { expect, test } from "@playwright/test";

test.describe("FormFit India PDF conversion suite", () => {
  test("PDF Tools hub lists all 10 Convert-to and Convert-from tools cleanly", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto("/pdf-tools/");
    await expect(page.locator("h1")).toContainText("Convert to PDF");
    for (const label of [
      "JPG to PDF",
      "WORD to PDF",
      "POWERPOINT to PDF",
      "EXCEL to PDF",
      "HTML to PDF",
      "PDF to JPG",
      "PDF to WORD",
      "PDF to POWERPOINT",
      "PDF to EXCEL",
      "PDF to PDF/A",
    ]) {
      await expect(page.getByRole("link", { name: new RegExp(label, "i") }).first()).toBeVisible();
    }
    expect(errors).toEqual([]);
  });

  test("JPG to PDF converts sample images and triggers PDF download", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto("/jpg-to-pdf/");
    await page.getByRole("button", { name: "Load Sample Images" }).click();
    await expect(page.getByText("sample-photo.png")).toBeVisible();
    await page.getByRole("button", { name: /Convert JPG to PDF/i }).click();
    await expect(page.getByTestId("pdf-conversion-result")).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("pdf-conversion-result")).toContainText("2 pages");

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Download PDF" }).click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
    expect(errors).toEqual([]);
  });

  test("HTML, Word, PowerPoint, and Excel to PDF work cleanly with samples", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    const cases = [
      { route: "/html-to-pdf/", sample: "Load Sample HTML", btn: /Convert HTML to PDF/i },
      { route: "/word-to-pdf/", sample: "Load Sample DOCX", btn: /Convert WORD to PDF/i },
      { route: "/powerpoint-to-pdf/", sample: "Load Sample PPTX", btn: /Convert POWERPOINT to PDF/i },
      { route: "/excel-to-pdf/", sample: "Load Sample XLSX", btn: /Convert EXCEL to PDF/i },
    ];

    for (const c of cases) {
      await page.goto(c.route);
      await page.getByRole("button", { name: c.sample }).click();
      await page.getByRole("button", { name: c.btn }).click();
      await expect(page.getByTestId("pdf-conversion-result")).toBeVisible({ timeout: 20000 });
      await expect(page.getByRole("button", { name: "Download PDF" })).toBeVisible();
    }
    expect(errors).toEqual([]);
  });

  test("PDF to JPG, Word, PowerPoint, Excel, and PDF/A run locally via PDF.js", async ({ page }) => {
    test.setTimeout(60000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    const cases = [
      { route: "/pdf-to-jpg/", btn: /Convert PDF to JPG/i, dl: "Download ZIP" },
      { route: "/pdf-to-word/", btn: /Convert PDF to WORD/i, dl: "Download DOCX" },
      { route: "/pdf-to-powerpoint/", btn: /Convert PDF to POWERPOINT/i, dl: "Download PPTX" },
      { route: "/pdf-to-excel/", btn: /Convert PDF to EXCEL/i, dl: "Download XLSX" },
      { route: "/pdf-to-pdfa/", btn: /Convert PDF to PDF\/A/i, dl: "Download PDF" },
    ];

    for (const c of cases) {
      await page.goto(c.route);
      await page.getByRole("button", { name: "Load Sample PDF" }).click();
      await expect(page.getByText("sample-report.pdf")).toBeVisible();
      await page.getByRole("button", { name: c.btn }).click();
      await expect(page.getByTestId("pdf-conversion-result")).toBeVisible({ timeout: 25000 });
      await expect(page.getByRole("button", { name: c.dl })).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
});
