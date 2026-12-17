// Renders the profile README's images from render/index.html, in the dark and light theme,
// at twice their size for sharp screens: npm run render
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";

const page_url = new URL("./index.html", import.meta.url).href;
const out = fileURLToPath(new URL("../assets/", import.meta.url));

const browser = await chromium.launch();
for (const theme of ["dark", "light"]) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 2 });
  await page.goto(page_url);
  await page.evaluate((dark) => document.documentElement.classList.toggle("dark", dark), theme === "dark");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every((img) => img.complete && img.naturalWidth > 0));
  for (const shot of await page.locator("[data-shot]").all()) {
    const name = await shot.getAttribute("data-shot");
    await shot.screenshot({ path: `${out}${name}-${theme}.png`, omitBackground: true });
  }
  await page.close();
}
await browser.close();
