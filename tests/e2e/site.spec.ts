import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { SECTION_IDS } from "../../src/content/graphs";

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  return errors;
}

async function openHome(page: Page) {
  await page.goto("/");
  await expect(page.locator("h1")).toContainText(
    /每一步|Every step/,
  );
  await page.waitForTimeout(500);
}

test("walks all chapters, loads maps and diagrams, and reports no errors", async ({ page }) => {
  const errors = collectErrors(page);
  await openHome(page);

  for (const id of SECTION_IDS) {
    const chapter = page.locator(`#${id}`);
    await chapter.scrollIntoViewIfNeeded();
    await expect(chapter.locator("h2").first()).toBeVisible();
  }

  await expect(page.locator("#system-map-runtime-inline-host .react-flow__node")).toHaveCount(13, {
    timeout: 20_000,
  });
  await expect
    .poll(async () => page.locator(".collab-panel:not([hidden]) .react-flow__node").count())
    .toBeGreaterThan(0);
  await expect(page.locator(".diagram-error")).toHaveCount(0);
  expect(await page.locator(".mermaid-svg svg").count()).toBeGreaterThanOrEqual(5);
  expect(await page.locator("body").innerText()).not.toContain("`");
  await expect(page.locator('a[href*="github.com/s1line1/agent-claude-code-rust"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("scenario lab steps through the approval path and syncs facts", async ({ page }, testInfo) => {
  await openHome(page);
  await page.locator("#execution").scrollIntoViewIfNeeded();
  await expect(page.locator(".scenario-panel:not([hidden]) .mermaid-svg svg").first()).toBeVisible({
    timeout: 20_000,
  });

  await page.getByRole("tab", { name: /工具审批|Tool approval/ }).click();
  const activePanel = page.locator(".scenario-panel:not([hidden])");
  await expect(activePanel.locator(".mermaid-svg svg")).toBeVisible({ timeout: 20_000 });
  await expect(activePanel.locator(".scenario-detail__title")).toContainText(
    /模型提出工具调用|model proposes/,
  );

  await activePanel.getByRole("button", { name: /下一步|Next/ }).click();
  await expect(activePanel.locator(".scenario-detail__title")).toContainText(
    /先确定是否需要人|Decide whether/,
  );
  await expect(activePanel.locator(".scenario-facts")).toContainText("NeedsApproval");
  await expect(activePanel.locator(".scenario-detail__body")).not.toContainText("`");

  const play = activePanel.getByRole("button", { name: /自动播放|Autoplay/ });
  if (testInfo.project.name === "desktop") {
    await play.click();
    await expect(activePanel.getByRole("button", { name: /停止|Stop/ })).toBeVisible();
    await activePanel.getByRole("button", { name: /停止|Stop/ }).click();
  }
});

test("architecture map switches views, selects nodes and opens full screen", async ({ page }) => {
  await openHome(page);
  await page.locator("#architecture").scrollIntoViewIfNeeded();
  await expect(page.locator("#system-map-runtime-inline-host .react-flow__node")).toHaveCount(13, {
    timeout: 20_000,
  });
  await page.locator("#architecture").getByRole("tab", { name: /Crate 依赖|Crate deps/ }).click();
  await expect(page.locator("#system-map-crates-inline-host .react-flow__node")).toHaveCount(11, {
    timeout: 20_000,
  });
  const picker = page.locator("#architecture .node-picker button").filter({ hasText: "agent-llm" });
  await picker.click();
  await expect(page.locator("#architecture .node-detail__title")).toHaveText("agent-llm");
  await expect(page.locator("#architecture .node-connections")).toContainText("agent-app");

  await page.locator("#architecture .architecture-graph .graph-stage__expand").first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".react-flow__node")).toHaveCount(11);
  await dialog.getByRole("button", { name: /关闭|Close/ }).click();
  await expect(dialog).toBeHidden();
});

test("collaboration topology modes and the task state table respond", async ({ page }) => {
  await openHome(page);
  await page.locator("#collaboration").scrollIntoViewIfNeeded();
  await expect
    .poll(async () => page.locator(".collab-panel:not([hidden]) .react-flow__node").count())
    .toBeGreaterThan(0);
  await page.getByRole("tab", { name: /^form_team/ }).click();
  let panel = page.locator(".collab-panel:not([hidden])");
  await expect(panel.locator(".react-flow__node")).toHaveCount(4, { timeout: 20_000 });
  await expect(panel.locator(".react-flow__edge")).toHaveCount(4);
  await expect(panel).toContainText(/form_team|默认路径/);

  await page.getByRole("tab", { name: /完成契约|Worker completion/ }).click();
  panel = page.locator(".collab-panel:not([hidden])");
  await expect(panel.locator(".react-flow__node")).toHaveCount(3, { timeout: 20_000 });
  await expect(panel.locator(".react-flow__edge")).toHaveCount(2);
  await expect(panel).toContainText(/read_result|write_result/);

  await page.locator(".state-machine .mini-switch button").nth(1).click();
  await expect(page.locator(".state-machine .transition-table")).toBeVisible();
  await expect(page.locator(".state-machine .transition-table")).toContainText(
    "Waiting",
  );
  await page.locator(".state-machine .mini-switch button").first().click();
  await expect(page.locator(".state-machine .mermaid-svg svg")).toBeVisible({ timeout: 20_000 });
});

test("persistence tabs render both protocols without markup leaks", async ({ page }) => {
  await openHome(page);
  await page.locator("#state").scrollIntoViewIfNeeded();
  await expect(page.locator("#state .mermaid-svg svg")).toBeVisible({ timeout: 20_000 });
  const stateText = await page.locator("#state").innerText();
  expect(stateText).not.toContain("`");

  await page.getByRole("tab", { name: /打开 \/ profile|Open \/ profile/ }).click();
  await expect(page.locator("#state .mermaid-svg svg")).toBeVisible({ timeout: 20_000 });
  await expect(page.locator("#state")).toContainText(/plan_normalization|restore/);
  await expect(page.locator(".diagram-error")).toHaveCount(0);
});

test("language and theme persist across reload and diagrams redraw", async ({ page }) => {
  const errors = collectErrors(page);
  await openHome(page);
  const header = page.locator(".site-header");
  await header.locator(".locale-toggle button").nth(1).click();
  await expect(page.locator("h1")).toContainText("Every step,");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  await page.locator(".theme-trigger").click();
  await page.getByRole("menuitemradio", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.locator(".diagram-error")).toHaveCount(0);

  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator("h1")).toContainText("Every step,");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator(".mermaid-svg svg").first()).toBeVisible({ timeout: 20_000 });
  expect(errors).toEqual([]);
});

test("copy button copies a quickstart command", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "clipboard permissions are validated on desktop");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await openHome(page);
  await page.locator("#run").scrollIntoViewIfNeeded();
  const button = page.locator("#run .code-block .copy-button").first();
  await button.click();
  await expect(button).toContainText(/已复制|Copied/);
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toContain("make install");
  expect(text).toContain("agentcc --help");
});

test("mobile menu opens, lists all chapters, navigates and avoids page overflow", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "mobile-only layout checks");
  await openHome(page);
  await page.getByRole("button", { name: /打开章节菜单|Open chapter menu/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".mobile-menu__nav a")).toHaveCount(9);
  await dialog.locator(".mobile-menu__nav a").filter({ hasText: /架构|Architecture/ }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/#architecture$/);
  await expect(page.locator("#system-map-runtime-inline-host .react-flow__node")).toHaveCount(13, {
    timeout: 20_000,
  });
  const widths = await page.evaluate(() => ({
    page: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
  }));
  expect(widths.page).toBeLessThanOrEqual(widths.viewport + 1);
});

test("automated accessibility scan has no serious or critical findings", async ({ page }) => {
  const errors = collectErrors(page);
  await openHome(page);
  await page.waitForTimeout(1200);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const blocking = results.violations.filter(
    (violation) => violation.impact === "serious" || violation.impact === "critical",
  );
  expect(blocking, JSON.stringify(blocking.map((v) => [v.id, v.nodes.length]))).toEqual([]);
  expect(errors).toEqual([]);
});
