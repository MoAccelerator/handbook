import fs from "node:fs"
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"

const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"))
const input = fs.readFileSync("inputs/board.circuit.json")
assert.equal(
  createHash("sha256").update(input).digest("hex"),
  "572cf7b70817c82c8dc5092b8104d8505c9324011f6f3311432044bda2ebf912",
)
const board = JSON.parse(input)
if (process.argv.includes("--refresh")) {
  // The Gerber exporter rejects solder-mask metadata on buried planes.
  // Adapt a local copy for cost estimation only. Never export fabrication data from it.
  const copy = structuredClone(board)
  let removed = 0
  for (const e of copy)
    if (
      e.type === "pcb_copper_pour" &&
      e.layer.startsWith("inner") &&
      e.covered_with_solder_mask === false
    ) {
      delete e.covered_with_solder_mask
      removed++
    }
  assert.equal(removed, 2)
  const file = "generated/quote-only.circuit.json"
  fs.writeFileSync(file, JSON.stringify(copy))
  const proc = spawnSync(
    "node_modules/.bin/tsci",
    ["quote", "estimate", file, "--quantity", "100", "--assembled", "100", "--json"],
    { encoding: "utf8" },
  )
  console.error(proc.stderr)
  fs.unlinkSync(file)
  assert.equal(proc.status, 0)
  fs.writeFileSync(
    "generated/refreshed-quote.json",
    JSON.stringify(JSON.parse(proc.stdout), null, 2),
  )
  console.log(
    "Review generated/refreshed-quote.json before replacing the frozen inputs. Reprice the baseline on the same date.",
  )
  process.exit(0)
}
const q = read("inputs/quote.json")
const old = read("inputs/drv-line.json")
assert.deepEqual(q.order, old.order)
assert.equal(q.priceTableVersion, old.priceTableVersion)
assert.equal(q.order.quantity, 100)
assert.equal(q.order.assembledQuantity, 100)
assert.equal(q.excludedBomLines.length, 0)
assert.equal(q.currency, "USD")
const src = new Map(
  board.filter((x) => x.type === "source_component").map((x) => [x.source_component_id, x]),
)
const installed = board
  .filter((x) => x.type === "pcb_component" && !x.do_not_place && src.has(x.source_component_id))
  .map((x) => src.get(x.source_component_id))
const names = installed.map((x) => x.name)
const assigned = q.bom.flatMap((x) => x.designators)
assert.deepEqual(names.sort(), assigned.sort())
assert.equal(new Set(assigned).size, 58)
assert.equal(new Set(q.bom.map((r) => r.part.lcsc)).size, q.bom.length)
const pages = read("inputs/part-pages.json")
const titles = {
  C49118551: "USB-PD MCU",
  C3010797: "Dual H-bridge",
  C391037: "Piezo buzzer",
  C2765186: "USB-C receptacle",
  C18077892: "PH, 4-pin, 2 mm",
  C318884: "BOOT switch",
  C52212029: "RGB LED",
  C52988551: "3 A fuse",
  C2891718: "Schottky diode",
  C19271225: "100 µF, 35 V",
  C2842387: "TVS diode",
  C81598: "Switching diode",
  C347186: "3.3 V LDO",
  C160921: "0.25 Ω, 1206",
  C95939: "10 kΩ NTC",
  C1525: "100 nF, 0402",
  C52923: "1 µF, 0402",
  C7472958: "1 µF, 50 V, 0603",
  C33546003: "10 µF, 0603",
  C15195: "10 nF, 50 V, 0402",
  C960916: "100 nF, 50 V, 0402",
  C11702: "1 kΩ, 0402",
  C25741: "100 kΩ, 0402",
  C25905: "5.1 kΩ, 0402",
  C25104: "330 Ω, 0402",
  C26083: "1 MΩ, 0402",
  C25744: "10 kΩ, 0402",
}
// Frozen quote v0.0.8, one line per unique SKU. Use the billed quantity
// for the tier, then allocate spares to one board. Prices are USD.
function price(row) {
  const p = row.part,
    used = row.quantity * 100
  const billed = p.isBasic
    ? used
    : p.billing
      ? Math.max(used + p.billing.spareQuantity, p.billing.minimumQuantity)
      : p.unitPrice < 0.03
        ? Math.max(used + 6, 20)
        : p.unitPrice < 0.2
          ? used + 4
          : used
  const unit = p.priceTiers.findLast((t) => t.fromQuantity <= billed)?.unitPrice ?? p.unitPrice
  return {
    lcsc: p.lcsc,
    name: titles[p.lcsc] ?? row.comment,
    mpn: p.mfr,
    url: pages[p.lcsc]?.url,
    refs: row.designators,
    qty: row.quantity,
    cost: (billed * unit) / 100,
  }
}
const bom = q.bom.map(price).sort((a, b) => b.cost - a.cost)
for (const r of bom) {
  assert.ok(titles[r.lcsc])
  assert.equal(pages[r.lcsc].mpn, r.mpn)
  const dest = new URL(r.url)
  assert.ok(
    dest.protocol === "https:" && (dest.host === "www.lcsc.com" || dest.host === "jlcpcb.com"),
  )
  assert.ok(dest.pathname.endsWith("/" + r.lcsc + ".html") || dest.pathname.endsWith("/" + r.lcsc))
  for (const ref of r.refs)
    assert.equal(installed.find((e) => e.name === ref).supplier_part_numbers.jlcpcb[0], r.lcsc)
}
const sum = (k) => bom.reduce((a, b) => a + b[k], 0)
const summary = Object.fromEntries(q.summary.rows.map((x) => [x.key, x.total / 100]))
const fees = Object.fromEntries(q.lineItems.map((x) => [x.key, x.cost / 100]))
assert.equal(Math.round(sum("cost") * 10000), Math.round(summary.parts * 10000))
assert.equal(
  Math.round((summary.fabrication + summary.assembly + summary.parts) * 10000),
  Math.round(q.total * 100),
)
const report = {
  date: q.priceTableVersion,
  bom,
  summary,
  fees,
  factory: q.total / 100,
  low: q.lowTotal / 100,
  high: q.highTotal / 100,
  delivered: q.grandTotal / 100,
  drv: price(old.driver).cost,
  ss: bom.find((x) => x.refs.includes("DRIVER")).cost,
}
fs.writeFileSync("generated/costs.json", JSON.stringify(report, null, 2))
fs.writeFileSync(
  "generated/q100-per-board.csv",
  [
    "LCSC,Part page,Manufacturer part number,Item,Refs,Fitted per board,USD per board at Q100",
    ...bom.map((r) =>
      [r.lcsc, r.url, r.mpn, '"' + r.name + '"', r.refs.join(" "), r.qty, r.cost.toFixed(6)].join(
        ",",
      ),
    ),
  ].join("\n") + "\n",
)
console.log(
  names.length,
  "placements,",
  bom.length,
  "priced lines. USD per PCBA at Q100",
  report.factory.toFixed(4),
)
