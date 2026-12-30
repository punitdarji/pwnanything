import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";

const site = process.env.SITE_URL || "http://127.0.0.1:4321/";
const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
});
try {
  const sample = JSON.parse(await readFile(new URL("../public/knowledge-graph.json", import.meta.url), "utf8"));
  sample.project.name = "Local test graph";
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => {
    if (response.status() >= 400) errors.push(response.url());
  });
  page.on("request", request => {
    if (request.method() !== "GET") errors.push(request.method() + " " + request.url());
  });
  page.setDefaultTimeout(10000);
  for (const width of [1366, 390]) {
    await page.setViewportSize({width, height: 850});
    await page.goto(site);
    await page.getByRole("button", {name: /main.tsx/}).click();
    await page.getByText("Entry point", {exact: true}).waitFor();
    await page.getByRole("button", {name: "Claude Code"}).click();
    await page.locator(".shell code").filter({hasText:"/plugin install"}).waitFor();
    assert.equal(await page.evaluate(() => globalThis.document.body.scrollWidth), width);
    await page.getByRole("link", {name: /Explore demo/}).click();
    const layer = page.locator(".react-flow__node-layer-cluster").first();
    await layer.waitFor();
    assert.equal(await page.evaluate(() => globalThis.document.body.scrollWidth), width);
    const input = page.locator('input[type="file"]');
    await input.setInputFiles({name: "bad.json", mimeType: "application/json", buffer: Buffer.from("{}")});
    await page.getByRole("alert").click();
    await input.setInputFiles({name: "graph.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(sample))});
    await page.getByText(sample.project.name, {exact:true}).first().waitFor();
    await page.getByRole("link", {name:"Reset"}).click();
    await layer.waitFor();
    if (width < 768) {
      assert.equal(await page.locator(".react-flow__minimap").isVisible(), false);
      await page.getByRole("button", {name: "Show search"}).click();
    }
    await page.getByTestId("search-input").fill("App.tsx");
    await page.getByRole("button", {name: /App.tsx/}).first().click();
    await page.locator(".react-flow__node-layer-cluster").first().waitFor({state:"detached"});
    console.log("Verified site, local graph loading, reset and search at width", width);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
