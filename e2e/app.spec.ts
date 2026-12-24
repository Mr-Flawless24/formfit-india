import { expect, test } from "@playwright/test";

test.describe("FormFit India static app", () => {
  test("home editor loads sample portrait, inspects 100%, rotates via keyboard, and downloads", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Resize Photos, Signatures/i })
    ).toBeVisible();

    await page.getByRole("button", { name: "Load Sample Portrait" }).click();

    // Workspace should display the loaded file and feasibility output
    await expect(page.getByText("sample-photo.png")).toBeVisible();
    await expect(page.getByText(/Ready: 200 × 230 px/i)).toBeVisible({
      timeout: 10000,
    });

    // Keyboard rotation on stage
    const stage = page.getByRole("region", { name: /Interactive crop canvas/i });
    await stage.focus();
    await stage.press("r");
    await expect(page.getByRole("button", { name: /Rotate 90° \(90°\)/i })).toBeVisible();

    // 100% Pixel Inspect toggle
    await page.getByRole("button", { name: "100% Pixel Inspect" }).click();
    await expect(page.getByText(/Exact 1:1 native pixel output/i)).toBeVisible();
    await page.getByRole("button", { name: "Exit 100% Inspect" }).click();

    // Download verified JPEG
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /Download JPEG/i }).click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/^formfit-photo-200x230\.jpg$/);

    expect(pageErrors).toEqual([]);
  });

  test("signature resizer handles transparent PNG and JPEG flatten preview", async ({
    page,
  }) => {
    await page.goto("/signature-resizer");
    await page.getByRole("button", { name: "Load Transparent Signature" }).click();

    await expect(page.getByText("sample-signature.png")).toBeVisible();
    await expect(page.getByText(/Transparent alpha detected/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /JPEG Flatten Active/i })).toBeVisible();

    await page
      .getByLabel(/Clean paper background & sharpen ink/i)
      .check();
    await expect(page.locator('[aria-live="polite"]')).toContainText(/140 × 60 px/i);
  });

  test("share link query params hydrate editor settings", async ({ page }) => {
    await page.goto(
      "/?v=1&m=signature&p=sig-nta&w=280&h=120&fit=fit&fmt=jpeg&min=4&max=30&bg=%23FFFFFF&rot=90&z=1.2"
    );

    await expect(page.locator("#width-input")).toHaveValue("280");
    await expect(page.locator("#height-input")).toHaveValue("120");
    await expect(page.locator("#min-kb-input")).toHaveValue("4");
    await expect(page.locator("#max-kb-input")).toHaveValue("30");
    await expect(page.getByRole("button", { name: /Rotate 90° \(90°\)/i })).toBeVisible();
  });

  test("consent banner gates analytics storage cleanly", async ({ page }) => {
    await page.goto("/compress-image");
    const acceptBtn = page.getByRole("button", { name: "Allow Anonymous Counts" });
    await expect(acceptBtn).toBeVisible();
    await acceptBtn.click();
    await expect(acceptBtn).toBeHidden();

    const stored = await page.evaluate(() =>
      window.localStorage.getItem("formfit_analytics_consent")
    );
    expect(stored).toBe("granted");
  });

  test("all secondary routes and guides render cleanly", async ({ page }) => {
    test.setTimeout(60000);
    const routes = [
      "/photo-resizer",
      "/signature-resizer",
      "/compress-image",
      "/image-resizer-in-kb",
      "/reduce-image-size-in-kb",
      "/resize-image-to-20kb",
      "/resize-image-to-50kb",
      "/resize-image-to-100kb",
      "/resize-image-to-200kb",
      "/bulk-image-resizer-in-kb",
      "/mb-to-kb-image-converter",
      "/jpg-png-webp-resizer-in-kb",
      "/pan-card-passport-photo-resizer-in-kb",
      "/sheet-workspace",
      "/exams",
      "/hsc-ssc-board-exam-photo-resizer",
      "/rrb-railway-defence-photo-resizer",
      "/banking-ibps-sbi-photo-resizer",
      "/ssc-photo-signature-resizer",
      "/upsc-photo-signature-resizer",
      "/nta-neet-jee-photo-resizer",
      "/ibps-gate-photo-resizer",
      "/us-visa-passport-photo-resizer",
      "/uk-schengen-visa-photo-resizer",
      "/compress-image-under-20kb-50kb",
      "/guides",
      "/guides/passport-photo-requirements",
      "/guides/signature-scan-guide",
      "/guides/compress-without-blur",
      "/about",
      "/contact",
      "/privacy",
      "/terms",
    ];
    for (const route of routes) {
      const resp = await page.goto(route);
      expect(resp?.status()).toBe(200);
      await expect(page.locator("h1")).toBeVisible();
    }
  });

  test("US Visa page pre-selects 600x600 preset", async ({ page }) => {
    await page.goto("/us-visa-passport-photo-resizer/");
    await expect(page.locator("#width-input")).toHaveValue("600");
    await expect(page.locator("#height-input")).toHaveValue("600");
    await expect(page.locator("#max-kb-input")).toHaveValue("240");
  });

  test("SEO artifacts (sitemap, robots, manifest, JSON-LD) are served cleanly", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    const ldJsonCount = await page.locator('script[type="application/ld+json"]').count();
    expect(ldJsonCount).toBeGreaterThanOrEqual(1);

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain("/photo-resizer");

    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain("Sitemap:");

    const manifest = await request.get("/manifest.webmanifest");
    expect(manifest.status()).toBe(200);
    expect((await manifest.json()).name).toBe("FormFit India");
  });

  test("Ask AI Assistant answers exam queries in Job AI tab and controls editor in Editor AI tab", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Ask AI Assistant" }).click();

    const dialog = page.getByRole("dialog", { name: "Ask AI Assistant" });
    await expect(dialog).toBeVisible();

    const jobTab = dialog.getByRole("tab", { name: /Job AI Assistant/i });
    const editorTab = dialog.getByRole("tab", { name: /Editor AI/i });
    await expect(jobTab).toHaveAttribute("aria-selected", "true");
    await expect(dialog).toContainText(/Real-Time Job & Exam Search/i);
    await expect(dialog).not.toContainText(/DeepSeek|MiniMax|Nemotron|Claude/i);

    const input = page.getByLabel("Ask AI Assistant prompt");
    await input.fill("Which exams are coming and what formats?");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(dialog).toContainText(/SSC/i);
    await expect(dialog).toContainText(/IBPS/i);
    await expect(dialog.getByRole("link", { name: /SSC Official Portal/i })).toBeVisible();

    await editorTab.click();
    await expect(editorTab).toHaveAttribute("aria-selected", "true");
    await input.fill("Set 600x600 under 240 kb zoom 150% rotate");
    await page.getByRole("button", { name: "Send" }).click();

    await expect(page.locator("#width-input")).toHaveValue("600");
    await expect(page.locator("#height-input")).toHaveValue("600");
    await expect(page.locator("#max-kb-input")).toHaveValue("240");
    await expect(page.getByRole("button", { name: /Rotate 90° \(90°\)/i })).toBeVisible();
  });

  test("16:9 multi-image workspace classifies photo + signature, lets Editor AI resize/arrange, and downloads", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/sheet-workspace/");
    await expect(
      page.getByRole("heading", { name: /16:9 Photo & Signature Combined Workspace/i })
    ).toBeVisible();

    await page.getByRole("button", { name: "Load Photo + Signature Below" }).click();
    await expect(page.getByText(/Detected Images on 16:9 Canvas \(2\)/i)).toBeVisible({
      timeout: 10000,
    });
    await expect(page.getByRole("button", { name: /Passport Photo \(sample-photo\.png/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Signature \(sample-signature\.png/i })).toBeVisible();

    // Ask Editor AI on the workspace to resize photo, set max kb, and arrange
    await page.getByRole("button", { name: "Ask Editor AI" }).click();
    const dialog = page.getByRole("dialog", { name: "Ask AI Assistant" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("tab", { name: /Editor AI/i })).toHaveAttribute(
      "aria-selected",
      "true"
    );

    const input = page.getByLabel("Ask AI Assistant prompt");
    await input.fill("Set photo width 300x345, signature below photo, under 120 kb");
    await page.getByRole("button", { name: "Send" }).click();

    await expect(page.locator("#sheet-maxkb")).toHaveValue("120");
    await page.getByRole("button", { name: "Close AI assistant" }).click();
    await page.getByRole("button", { name: /Passport Photo \(sample-photo\.png/i }).click();
    await expect(page.locator("#layer-w")).toHaveValue("300");
    await expect(page.locator("#layer-h")).toHaveValue("345");

    await expect(page.getByText(/Ready: 1280 × 720 px/i)).toBeVisible({ timeout: 10000 });
    const dlBtn = page.getByRole("button", { name: /Download 16:9 Image/i });
    await dlBtn.scrollIntoViewIfNeeded();

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      dlBtn.click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/^formfit-16x9-1280x720\.jpg$/);

    expect(pageErrors).toEqual([]);
  });

  test("Job AI + upload reads PDF notification rules, applies them to loaded photo, and auto-downloads", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/");
    await page.getByRole("button", { name: "Load Sample Portrait" }).click();
    await expect(page.getByText("sample-photo.png")).toBeVisible();

    await page.getByRole("button", { name: "Ask AI Assistant" }).click();
    const dialog = page.getByRole("dialog", { name: "Ask AI Assistant" });
    await expect(dialog).toBeVisible();

    const pdfBody =
      "%PDF-1.4\n1 0 obj\n<< /Length 75 >>\nstream\nBT /F1 12 Tf 72 720 Td (SSC Notice: Passport Photograph 240x300 px 15 to 45 KB JPEG white background) Tj ET\nendstream\nendobj\n%%EOF";
    await dialog.getByLabel("Notification file upload input").setInputFiles({
      name: "ssc-notice.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(pdfBody, "utf8"),
    });

    await expect(dialog.getByText("ssc-notice.pdf")).toBeVisible();

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      dialog.getByRole("button", { name: "Send" }).click(),
    ]);

    expect(download.suggestedFilename()).toBe("formfit-photo-240x300.jpg");
    await expect(dialog).toContainText(/240 × 300 px/);
    await expect(page.locator("#width-input")).toHaveValue("240");
    await expect(page.locator("#height-input")).toHaveValue("300");
    await expect(page.locator("#max-kb-input")).toHaveValue("45");

    expect(pageErrors).toEqual([]);
  });

  test("AI assistant accepts two uploaded images, arranges vertical portrait + signature below, and auto-downloads", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/");
    await page.getByRole("button", { name: "Ask AI Assistant" }).click();
    const dialog = page.getByRole("dialog", { name: "Ask AI Assistant" });
    await expect(dialog).toBeVisible();

    await dialog
      .getByLabel("Notification file upload input")
      .setInputFiles([
        "public/samples/sample-photo.png",
        "public/samples/sample-signature.png",
      ]);

    await expect(dialog.getByText("sample-photo.png")).toBeVisible();
    await expect(dialog.getByText("sample-signature.png")).toBeVisible();

    const input = page.getByLabel("Ask AI Assistant prompt");
    await input.fill(
      "Make it vertical, add the signature below to the candidate's face, and download"
    );

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      dialog.getByRole("button", { name: "Send" }).click(),
    ]);

    await expect(page).toHaveURL(/\/sheet-workspace\/?/);
    expect(download.suggestedFilename()).toBe("formfit-16x9-720x1280.jpg");
    await expect(page.getByRole("button", { name: /Passport Photo \(sample-photo\.png/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Signature \(sample-signature\.png/i })).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test("Editor AI maximizes, fills 16:9, minimizes, scales workspace, enhances, and downloads by prompt", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/sheet-workspace/");
    await page.getByRole("button", { name: "Load Photo + Signature Below" }).click();
    await expect(page.getByText(/Detected Images on 16:9 Canvas \(2\)/i)).toBeVisible();

    await page.getByRole("button", { name: "Ask Editor AI" }).click();
    const dialog = page.getByRole("dialog", { name: "Ask AI Assistant" });
    const input = page.getByLabel("Ask AI Assistant prompt");

    // 1. Increase workspace size -> 1920x1080
    await input.fill("Increase workspace size");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.locator("#sheet-res")).toHaveValue("1920x1080");

    // 2. Make it 16:9 fill on selected layer + enhance + download by prompt
    await input.fill("Fill screen, enhance image clarity, and download");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Send" }).click(),
    ]);
    expect(download.suggestedFilename()).toBe("formfit-16x9-1920x1080.jpg");
    await expect(page.locator("#layer-w")).toHaveValue("1920");
    await expect(page.locator("#layer-h")).toHaveValue("1080");

    // 3. Minimize image & decrease workspace size -> 1280x720
    await input.fill("Minimize image and decrease workspace size");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.locator("#sheet-res")).toHaveValue("1280x720");
    const minimizedW = Number(await page.locator("#layer-w").inputValue());
    expect(minimizedW).toBeLessThan(600);

    expect(pageErrors).toEqual([]);
  });

  test("bulk KB compressor and cm@DPI unit conversion work accurately", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/reduce-image-size-in-kb/");
    await page.getByRole("button", { name: "cm @ DPI" }).click();
    await page.locator("#cm-width-input").fill("3.5");
    await page.locator("#cm-height-input").fill("4.5");
    await expect(page.getByText(/Dimensions \(276 × 354 px\)/i)).toBeVisible();

    await page.goto("/bulk-image-resizer-in-kb/");
    await page.getByRole("button", { name: "20 KB" }).click();
    await page.getByRole("button", { name: /Test Batch \(2 Sample Images\)/i }).click();
    await expect(page.getByText(/Compressed Queue \(2\)/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByText("sample-photo.png")).toBeVisible();
    await expect(page.getByText("sample-signature.png")).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test("Editor AI receives active workspace canvas image automatically for visual Q&A without leaking model names", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    let capturedRequest: {
      mode?: string;
      attachments?: Array<{ dataUrl?: string; fileName?: string }>;
    } | null = null;

    await page.route("**/v1/ai", async (route) => {
      capturedRequest = route.request().postDataJSON();
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          model: "formfit-ai",
          raw: JSON.stringify({
            reply: "The active canvas shows the portrait photo cleanly (checked via FormFit AI).",
            actions: [],
          }),
          links: [],
        }),
      });
    });

    await page.goto("/sheet-workspace/");
    await page.getByRole("button", { name: "Load Photo + Signature Below" }).click();
    await expect(page.getByText(/Detected Images on 16:9 Canvas \(2\)/i)).toBeVisible();

    await page.getByRole("button", { name: "Ask Editor AI" }).click();
    const dialog = page.getByRole("dialog", { name: "Ask AI Assistant" });
    await dialog.getByLabel("Ask AI Assistant prompt").fill("Which animal or subject is in this image?");
    await dialog.getByRole("button", { name: "Send" }).click();

    await expect(dialog).toContainText(/active canvas shows the portrait photo cleanly/i);
    await expect(dialog).not.toContainText(/DeepSeek|Nemotron|NVIDIA|OpenAI|Gemini/i);
    expect(capturedRequest).not.toBeNull();
    expect(capturedRequest!.mode).toBe("editor");
    expect(capturedRequest!.attachments?.length).toBeGreaterThan(0);
    expect(capturedRequest!.attachments![0].dataUrl).toMatch(/^data:image\/jpeg;base64,/);

    expect(pageErrors).toEqual([]);
  });
});
