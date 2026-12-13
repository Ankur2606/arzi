import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto("https://arzi-clerk.netlify.app/", { waitUntil: "load" });
await page.getByRole("button", { name: /बिजली/ }).click();
for (const answer of ["45219", "12/12/2026"]) {
  const input = page.locator("input.answer");
  await input.waitFor({ timeout: 30000 });
  await input.fill(answer);
  await page.getByRole("button", { name: /Next|Draft the letter/ }).click();
  await page.waitForTimeout(600);
}
await page.locator(".timeline").waitFor({ timeout: 60000 });
await page.locator(".timeline").scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
const txt = await page.locator(".timeline").innerText();
await page.screenshot({ path: "/downloads/arzi-timeline.png", fullPage: false });
console.log(txt.slice(0, 700));
await browser.close();
