import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";

const expectedProjects = [
  {
    name: "Luxury Massage & Spa",
    url: "https://aguad246-oss.github.io/msag2/",
  },
  {
    name: "كوكب الخدمات",
    url: "https://aguad246-oss.github.io/kokb-alkadmat/",
  },
  { name: "Massage & Relax", url: "https://aguad246-oss.github.io/msaag/" },
];

test("only the requested sections and three authentic projects are present", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page).toHaveTitle("Aghiad | أغيد - ملف الأعمال");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("main > section")).toHaveCount(3);
  await expect(page.locator("h1")).toHaveText("Aghiad.");
  await expect(page.locator(".project-card")).toHaveCount(3);
  await expect(page.locator("body")).not.toContainText(
    /مهارات|شهادات|مبرمج محترف|سنوات من الخبرة|سلة المشتريات|إتمام الدفع|Checkout|Supellex|سوباليكس/,
  );
  await expect(
    page.locator('a[href^="mailto:"], a[href^="tel:"], form'),
  ).toHaveCount(0);

  for (const [index, project] of expectedProjects.entries()) {
    const card = page.locator(".project-card").nth(index);
    await expect(card.locator("h3")).toHaveText(project.name);
    const link = card.locator(".project-link");
    await expect(link).toHaveAttribute("href", project.url);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await card.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        card
          .locator("img")
          .evaluate(
            (image: HTMLImageElement) =>
              image.complete && image.naturalWidth > 0,
          ),
      )
      .toBe(true);
  }
  expect(errors).toEqual([]);
});

test("desktop navigation, calls to action and back-to-top work", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "استكشف أعمالي", exact: true }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(
    page.locator('.desktop-nav a[href="#projects"]'),
  ).toHaveAttribute("aria-current", "location");
  await page.getByRole("link", { name: "العودة للأعلى", exact: true }).click();
  await expect(page).toHaveURL(/#home$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.getByRole("link", { name: "تعرّف عليّ", exact: true }).click();
  await expect(page).toHaveURL(/#about$/);
  await expect(page.locator('.desktop-nav a[href="#about"]')).toHaveAttribute(
    "aria-current",
    "location",
  );
});

test("mobile menu opens, navigates and closes with escape or backdrop", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.locator(".menu-toggle");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".mobile-nav")).toBeVisible();
  await page.locator('.mobile-nav a[href="#projects"]').click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".mobile-nav")).toHaveCount(0);
  await toggle.click();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await page.locator(".menu-backdrop").click({ position: { x: 20, y: 600 } });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

for (const [index, project] of expectedProjects.entries()) {
  test(`project ${index + 1} opens its unchanged live URL`, async ({
    page,
  }) => {
    await page.goto("/");
    const opened = page.waitForEvent("popup");
    await page.locator(".project-link").nth(index).click();
    const popup = await opened;
    await popup.waitForLoadState("domcontentloaded");
    expect(popup.url()).toBe(project.url);
    expect(await popup.title()).toContain(project.name);
    await popup.close();
  });
}

test("responsive layouts have no horizontal overflow", async ({ page }) => {
  await page.goto("/");
  for (const width of [320, 360, 390, 520, 768, 820, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(100);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await expect(page.locator(".project-card")).toHaveCount(3);
  }
});

test("keyboard users can skip navigation and motion preferences are respected", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    ),
  ).toBe("auto");
});

test("real project previews open, cycle through exactly three projects and restore focus", async ({
  page,
}) => {
  await page.goto("/");
  const trigger = page.locator(".project-preview").first();
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(page.locator("#preview-title")).toHaveText(
    expectedProjects[0].name,
  );
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await dialog
    .getByRole("button", { name: "المشروع التالي", exact: true })
    .click();
  await expect(page.locator("#preview-title")).toHaveText(
    expectedProjects[1].name,
  );
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#preview-title")).toHaveText(
    expectedProjects[2].name,
  );
  await dialog
    .getByRole("button", { name: "المشروع التالي", exact: true })
    .click();
  await expect(page.locator("#preview-title")).toHaveText(
    expectedProjects[0].name,
  );
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#preview-title")).toHaveText(
    expectedProjects[2].name,
  );
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
});

test("preview links retain the original URL and backdrop dismisses the dialog", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".project-preview").nth(1).click();
  await expect(page.locator(".preview-bottom .button")).toHaveAttribute(
    "href",
    expectedProjects[1].url,
  );
  await expect(page.locator(".preview-url")).toHaveAttribute(
    "href",
    expectedProjects[1].url,
  );
  await page.mouse.click(5, 5);
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("language switch translates content, changes direction, and remembers the preference", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".language-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page).toHaveTitle("Aghiad | Personal Portfolio");
  await expect(page.locator(".hero-description")).toContainText("AI tools");
  await expect(page.locator(".project-card")).toHaveCount(3);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.locator(".language-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});

test("mobile gallery remains usable and English has no horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator(".project-preview").nth(2).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("button", { name: "إغلاق المعاينة", exact: true })
    .click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.locator(".language-toggle").click();
  for (const width of [320, 390, 768, 900, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(100);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});

test("desktop and mobile menu pass WCAG A and AA automated checks", async ({
  page,
}) => {
  await page.goto("/");
  for (const target of [
    "#about-heading",
    "#projects-heading",
    ".projects-grid",
  ])
    await page.locator(target).scrollIntoViewIfNeeded();
  let audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator(".menu-toggle").click();
  audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
});

test("enlarged image dialog passes automated accessibility checks", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".project-preview").first().click();
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
});

test("English content and navigation pass automated accessibility checks", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".language-toggle").click();
  for (const target of ["#projects-heading", "#about-heading"])
    await page.locator(target).scrollIntoViewIfNeeded();
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
});

test("delivery page provides separate complete files and working copy buttons", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/downloads/copy-code.html");
  await expect(page.locator(".file")).toHaveCount(13);
  await expect(page.locator("pre > code")).toHaveCount(13);
  await expect(page.locator(".file").nth(1)).toContainText("src/App.tsx");
  await expect(page.locator(".file").nth(1)).toContainText(
    "TypeScript مع JSX (TSX)",
  );
  for (const [number, path] of [
    [1, "index.html"],
    [2, "src/App.tsx"],
  ] as const) {
    await page.locator(`[data-code="code-${number}"]`).click();
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe(readFileSync(path, "utf8").trimEnd() + "\n");
  }
});
