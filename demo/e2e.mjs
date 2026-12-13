// Live smoke test: empty browser, real deployed site, the electricity bill case end to end.
import { chromium } from "playwright";
const t0 = Date.now();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 120)));
await page.goto("https://arzi-clerk.netlify.app/", { waitUntil: "load" });
await page.getByRole("button", { name: /बिजली/ }).click();
for (const answer of ["45219", "12/12/2026"]) {
  const input = page.locator("input.answer");
  await input.waitFor({ timeout: 30000 });
  await input.fill(answer);
  await page.getByRole("button", { name: /Next|Draft the letter/ }).click();
  await page.waitForTimeout(600);
}
await page.locator(".paper").waitFor({ timeout: 60000 });
const score = await page.locator(".ring span").innerText();
const checks = await page.locator(".checks li.ok").count();
const subject = await page.locator(".subject").innerText();
const office = await page.locator(".to b").innerText();
console.log(JSON.stringify({ seconds: ((Date.now() - t0) / 1000).toFixed(1), score: score.replace(/\s+/g, ""), checksPassed: checks, subject: subject.slice(0, 60), office: office.slice(0, 60), pageErrors: errors }, null, 1));
await browser.close();
