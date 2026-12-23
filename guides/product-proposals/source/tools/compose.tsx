// Compile authored TSX with tscircuit. Both editions are printed solely from
// datasheet_document and datasheet_block_* records, including native references.
import { Circuit } from "tscircuit"
import { writeBrief } from "./brief"
import partPages from "../inputs/part-pages.json"
import { convertCircuitJsonToDatasheetSvgs } from "circuit-to-svg"
import { renderToStaticMarkup } from "react-dom/server"
import type { ReactElement } from "react"
import { mkdirSync, writeFileSync, readFileSync } from "node:fs"
import assert from "node:assert/strict"
import Product from "../proposal"
import Guide from "../guide"
import Template from "../template"
import { outline, pageSections } from "../standard"
import { PhasePlot, Plan, Section } from "../figures"

const read = (name: string) => readFileSync(name, "utf8")
mkdirSync("dist/datasheets", { recursive: true })
for (const [file, view] of [
  ["plan", <Plan />],
  ["phase", <PhasePlot />],
  ["section", <Section />],
] as const) {
  let svg = renderToStaticMarkup(view).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ')
  if (file === "plan")
    svg = svg.replace(
      'href="top.png"',
      'href="data:image/png;base64,' + readFileSync("generated/top.png").toString("base64") + '"',
    )
  writeFileSync("generated/" + file + ".svg", svg)
}

async function compile(jsx: ReactElement, key: string) {
  const c = new Circuit()
  c.add(jsx)
  await c.renderUntilSettled()
  const rows = c.getCircuitJson()
  const doc = rows.find((x) => x.type === "datasheet_document")!
  assert.ok(doc)
  assert.ok(!rows.some((x) => x.type.endsWith("_error")))
  if (key !== "guide") {
    const headings = rows.filter((x) => x.type === "datasheet_block_section" && x.level === 1)
    assert.deepEqual(
      headings.map((x: any) => [x.name, x.title]),
      outline.map(([id, t]) => [id, t]),
    )
    assert.deepEqual(
      headings.map((x: any) => x.number),
      outline.map((_, i) => String(i + 1)),
    )
    assert.equal(rows.filter((x) => x.type === "datasheet_block_page").length, pageSections.length)
  }
  // Accept a build only when the stock tscircuit SVG renderer also accepts the records.
  // The compact print layout below uses the explicit paper breaks in the TSX.
  assert.ok(convertCircuitJsonToDatasheetSvgs(rows).length)
  writeFileSync(`dist/datasheets/${key}.circuit.json`, JSON.stringify(rows, null, 2))
  console.log(key, rows.length, "records")
  return { doc, rows }
}
const book = await compile(<Product />, "proposal")
const appendix = await compile(<Guide />, "guide")
const starter = await compile(<Template />, "template")
writeBrief(starter.rows)
if (process.argv.includes("--verify")) {
  const data = JSON.parse(read("dist/product/circuit.json"))
  const onlyDocument = (records: any[]) => records.filter((r) => r.type.startsWith("datasheet"))
  assert.deepEqual(
    onlyDocument(data),
    onlyDocument(JSON.parse(read("dist/datasheets/proposal.circuit.json"))),
    "Rebuild the product after editing the datasheet",
  )
  console.log("Embedded and standalone datasheets match.")
}
const html = (v: any) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
const attr = (x: string) => html(x)
const idOf = (b: any) => b[b.type + "_id"]
const label = (id: string) => id.replace(/[^a-z0-9_-]/gi, "-")
const tag = (t: string, body: string) => "<" + t + ">" + body + "</" + t + ">"
const hash = (id: string) => "#" + label(id)
// Native datasheet table cells contain plain values. Preserve the value and
// attach its verified catalog destination in both print and HTML editions.
const suppliers = new Map(Object.entries(partPages).map(([id, r]) => [id, r.url]))
function partLink(v: string | number) {
  return html(v).replace(/\bC\d{4,}\b/g, (id) => {
    const url = suppliers.get(id)
    if (!url) throw new Error("Missing catalog page for " + id)
    return `<a class="part-id" href="${attr(url)}">${id}</a>`
  })
}
function render({ doc, rows }: typeof book, isGuide = false) {
  const kids = new Map<string | undefined, any[]>()
  const ids = new Set<string>()
  for (const row of rows as any[]) {
    if (!row.type.startsWith("datasheet_block_")) continue
    ids.add(idOf(row))
    const parent = row.parent_datasheet_block_id
    if (!kids.has(parent)) kids.set(parent, [])
    kids.get(parent)!.push(row)
  }
  for (const list of kids.values()) list.sort((a, b) => a.order - b.order)
  function draw(b: any): string {
    const id = idOf(b),
      list = kids.get(id) ?? []
    const inner = () => list.map(draw).join("")
    const attrs = `id="${label(id)}" data-name="${attr(b.name)}"`
    const type = b.type.slice("datasheet_block_".length)
    switch (type) {
      case "columns":
        return `<div class="columns" ${attrs}>${inner()}</div>`
      case "group":
        return `<div class="group" ${attrs}>${inner()}</div>`
      case "section": {
        const heading = `${b.number ? "<span>" + html(b.number) + "</span> " : ""}${html(b.title)}`
        return `<article ${attrs}>${tag(b.level === 1 ? "h2" : "h3", heading)}${inner()}</article>`
      }
      case "paragraph":
        return `<p class="${b.tone}" ${attrs}>${inner()}</p>`
      case "text_run": {
        const body = html(b.text)
        switch (b.format) {
          case "code":
          case "strong":
          case "em":
            return tag(b.format, body)
          case "ref":
            assert.ok(ids.has(b.target_datasheet_block_id))
            return `<a href="${hash(b.target_datasheet_block_id)}">${body}</a>`
          case "link":
            return `<a href="${attr(b.href)}">${body}</a>`
          default:
            return body
        }
      }
      case "list":
        return tag(b.ordered ? "ol" : "ul", list.map((e) => tag("li", html(e.text))).join(""))
      case "links":
        return `<p class="sources" ${attrs}>${list.map((e) => `<a href="${attr(e.href)}">${html(e.text)}</a>`).join(" &nbsp; | &nbsp; ")}</p>`
      case "code":
        return `<pre ${attrs}>${html(b.text)}</pre>`
      case "table": {
        const weights: number[] = b.widths ?? b.columns.map(() => 1),
          sum = weights.reduce((a, b) => a + b, 0)
        const cols = weights.map((w) => `<col style="width:${(w * 100) / sum}%"/>`).join("")
        const th = b.columns.map((t: string) => tag("th", html(t))).join("")
        const caption = b.caption
          ? `<caption>${b.number ? "Table " + b.number + ". " : ""}${html(b.caption)}</caption>`
          : ""
        const conditions = b.test_conditions
          ? `<tr class="conditions"><td colspan="${b.columns.length}">${html(b.test_conditions)}</td></tr>`
          : ""
        const body = list
          .map((r) => {
            const cells = r.cells
              .map((v: string | number, i: number) => {
                const link = isGuide && b.name === "standard" && i === 1
                const content = link
                  ? `<a href="${hash(book.doc.datasheet_document_id + "/named/" + outline[r.order][0])}">${html(v)}</a>`
                  : partLink(v)
                const numeric = /^(?:-?[\d.]+|Unquoted)$/.test(String(v))
                return `<td${numeric ? ' class="num"' : ""}>${content}</td>`
              })
              .join("")
            return `<tr>${cells}</tr>`
          })
          .join("")
        return `<div class="tab" ${attrs}><table>${caption}<colgroup>${cols}</colgroup><thead>${conditions}<tr>${th}</tr></thead><tbody>${body}</tbody></table>${(b.notes || []).map((v: string) => `<p class="footnote">${html(v)}</p>`).join("")}</div>`
      }
      case "image": {
        const picture = b.src.endsWith(".svg")
          ? read(b.src).replace(/<svg /, '<svg aria-label="' + attr(b.alt) + '" ')
          : `<img src="${attr(b.src)}" alt="${attr(b.alt)}"/>`
        return `<figure ${attrs} class="${b.size}">${picture}${b.caption ? tag("figcaption", html((b.number ? "Figure " + b.number + ". " : "") + b.caption)) : ""}</figure>`
      }
      default:
        throw new Error("Missing print rule for " + type)
    }
  }
  return (kids.get(undefined) ?? []).map((p, i) => {
    assert.equal(p.type, "datasheet_block_page")
    const main = (kids.get(idOf(p)) ?? []).map(draw).join("")
    const date = new Date(doc.date + "T00:00:00Z")
      .toLocaleDateString("en-US", { timeZone: "UTC", month: "long", year: "numeric" })
      .toUpperCase()
    const line = `${doc.source_code ?? "Author guide"}  /  REV. ${doc.revision}  /  ${date}`
    const logo = doc.logo_src ? read(doc.logo_src) : html(doc.author)
    return {
      main,
      id: p.name,
      header: `<header><div class="mark">${logo}</div><div class="part">${html(doc.part)}<div>${html(line)}</div></div></header>`,
      title: i === 0 ? tag("h1", html(doc.title)) : "",
      foot: isGuide ? "Product Proposal Guidelines" : html(doc.source_edition ?? doc.part),
      href: doc.source_url || doc.logo_href || "https://tscircuit.com",
      part: doc.part,
    }
  })
}
const sheets = render(book)
const guideSheets = render(appendix, true)
for (const mode of ["guide", "sample"]) {
  const chosen = mode === "guide" ? [...sheets, ...guideSheets] : sheets
  const title =
    mode === "guide"
      ? book.doc.part + " | Product Proposal and Authoring Guidelines"
      : book.doc.title
  const pages = chosen
    .map(
      (p, i) => `<section class="sheet" id="${attr(p.id)}">
  ${p.header}<main>${p.title}${p.main}</main>
  <footer><a href="https://tscircuit.com/">tscircuit.com</a><a href="${attr(p.href)}">${p.foot}</a>${mode === "guide" && i === 0 ? '<a href="#authoring">Author Guidelines (p. 7)</a>' : ""}<span>${i + 1}</span></footer></section>`,
    )
    .join("\n")
  writeFileSync(
    mode + ".html",
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${html(title)}</title><link href="sheet.css" rel="stylesheet"></head><body>${pages}</body></html>`,
  )
}
