import { chromium } from "playwright-core"
import { pathToFileURL } from "node:url"
import path from "node:path"
import fs from "node:fs"
import assert from "node:assert/strict"
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: "chrome" }),
  args: ["--allow-file-access-from-files"],
})
let overflow = false
try {
  for (const name of ["guide", "sample"]) {
    const page = await browser.newPage({ viewport: { width: 1050, height: 1250 } })
    await page.emulateMedia({ media: "print" })
    const bad = []
    page.on("requestfailed", (r) => bad.push(r.url()))
    await page.goto(pathToFileURL(path.resolve(name + ".html")).href, { waitUntil: "load" })
    await page.evaluate(() => document.fonts.ready)
    const missed = await page.evaluate(() =>
      [...document.querySelectorAll("a[href^='#']")]
        .filter((a) => !document.getElementById(a.hash.slice(1)))
        .map((a) => a.textContent),
    )
    assert.deepEqual(missed, [])
    const expected = JSON.parse(fs.readFileSync("inputs/part-pages.json", "utf8"))
    const ids = await page.$$eval('[data-name="parts"] a.part-id', (nodes) =>
      nodes.map((a) => [a.textContent, a.href]),
    )
    assert.equal(ids.length, Object.keys(expected).length)
    assert.deepEqual(
      Object.fromEntries(ids),
      Object.fromEntries(Object.entries(expected).map(([k, r]) => [k, r.url])),
    )
    assert.equal(await page.locator('[data-name="bringup"] table').count(), 0)
    const dims = await page.evaluate(() =>
      [...document.querySelectorAll("section.sheet")].map((s) => {
        const b = (e) => e.getBoundingClientRect()
        let m = s.querySelector("main"),
          f = s.querySelector("footer")
        return {
          id: s.id,
          free: Math.round((b(f).top - b(m).bottom) * 0.75),
          wide: [...s.querySelectorAll("p,pre,td,figure,div,table")]
            .filter((e) => e.offsetWidth > 0 && e.scrollWidth > e.clientWidth + 3)
            .map((e) => e.tagName + ":" + e.textContent.slice(0, 50)),
        }
      }),
    )
    assert.equal(dims.length, name === "guide" ? 7 : 6)
    if (name === "guide") console.log(dims)
    assert.deepEqual(bad, [])
    if (dims.some((d) => d.free < 7 || d.wide.length)) overflow = true
    const file = name === "guide" ? "product-proposals.pdf" : "CH-NEMA17.pdf"
    await page.pdf({
      path: file,
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
      outline: true,
    })
    await page.close()
  }
} finally {
  await browser.close()
}
if (overflow) {
  console.error("Review page fit before distributing the PDF.")
  process.exitCode = 1
}
