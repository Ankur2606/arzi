import { chromium } from "playwright";
import { mkdirSync, readdirSync } from "node:fs";
const OUT = "demo/raw6"; mkdirSync(OUT, { recursive: true });
const TEXT = "Sir mera bijli ka bill galat aaya hai. Pichle mahine 800 rupaye tha, is mahine 4200 rupaye ka bill aa gaya. Consumer number 4521987650 hai, September ka bill hai. Main Bhopal me rehta hoon, naam Sunita Bai.";

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir: OUT, size: { width: 1280, height: 800 } } });
const page = await ctx.newPage();
const wait = (ms) => page.waitForTimeout(ms);
const t0 = Date.now(); const mark = (l) => console.log(l, ((Date.now() - t0) / 1000).toFixed(1) + "s");

await page.goto("https://arzi-clerk.netlify.app/", { waitUntil: "load" });
await wait(6000);
await page.locator("textarea").click();
await page.locator("textarea").type(TEXT, { delay: 30 });
await wait(800);
await page.getByRole("button", { name: /Draft it/ }).click();
await wait(6000);
for (const a of ["45219", "12/12/2026"]) {
  const input = page.locator("input.answer");
  if (await input.count()) {
    await input.type(a, { delay: 110 });
    await wait(900);
    await page.getByRole("button", { name: /Next|Draft the letter/ }).click();
    await wait(a === "45219" ? 4200 : 0);
  }
}
mark("answered");
// wait for the letter, retrying the draft if the model hiccups
let ok = 0;
for (let i = 0; i < 3 && !ok; i++) {
  try { await page.locator(".paper").waitFor({ timeout: 45000 }); ok = 1; }
  catch { const retry = page.getByRole("button", { name: /Try again/ }); if (await retry.count()) await retry.click(); }
}
if (!ok) { console.log("FLOW FAILED"); await ctx.close(); await browser.close(); process.exit(1); }
const model = await page.locator(".score > div:last-child small").innerText();
mark("letter " + model);
await wait(12000);
await page.mouse.wheel(0, 420);
mark("timeline");
await wait(11000);
await page.mouse.wheel(0, 420);
mark("proof");
await wait(6000);
await page.goto("https://arzi-clerk.netlify.app/#/evals", { waitUntil: "load" });
await wait(7000);
mark("done");
await ctx.close(); await browser.close();
console.log("model in panel:", model);
console.log("files:", readdirSync(OUT).join(", "));
