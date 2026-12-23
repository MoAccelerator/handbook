// Only the paper layout changes. Labels, identities, pin links, direction, line
// styles, arrowheads and power/signal roles come from the compiled TSX page.
import { readFileSync, writeFileSync } from "node:fs"
import { convertCircuitJsonToSystemSvg } from "circuit-to-svg"
import assert from "node:assert/strict"
const db = JSON.parse(readFileSync("dist/product/circuit.json", "utf8"))
const records = db.filter((x) => x.type.startsWith("system_block_"))
const page = records.find((x) => x.type === "system_block_page")
const W = 212,
  H = 104
Object.assign(page, { width: W, height: H })
const points = {
  data: [20, 12],
  logic: [77, 12],
  fuse: [134, 12],
  rail: [191, 12],
  power: [134, 52],
  mcu: [77, 52],
  bridge: [134, 92],
  motor: [191, 92],
}
const xy = ([x, y]) => ({ x: x - W / 2, y: H / 2 - y })
const names = {}
for (const b of records.filter((x) => x.type === "system_block_component")) {
  names[b.system_block_component_id] = b.name
  Object.assign(b, { center: xy(points[b.name]), width: 35, height: 19 })
  assert.ok(b.pcb_component_ids?.length)
}
// Waypoints and label centres only, with no duplicate interface text.
const paper = {
  "data-logic": [
    [
      [37.5, 12],
      [59.5, 12],
    ],
    [48.5, 8],
  ],
  "power-fuse": [
    [
      [134, 42.5],
      [134, 21.5],
    ],
    [143, 32],
  ],
  "fuse-logic": [
    [
      [116.5, 12],
      [94.5, 12],
    ],
    [105.5, 8],
  ],
  "fuse-rail": [
    [
      [151.5, 12],
      [173.5, 12],
    ],
    [162.5, 8],
  ],
  "logic-mcu": [
    [
      [77, 21.5],
      [77, 42.5],
    ],
    [84, 32],
  ],
  "rail-bridge": [
    [
      [191, 21.5],
      [191, 72],
      [141, 72],
      [141, 82.5],
    ],
    [179.5, 46],
  ],
  "data-mcu": [
    [
      [20, 21.5],
      [20, 52],
      [59.5, 52],
    ],
    [40, 47],
  ],
  "power-mcu": [
    [
      [116.5, 52],
      [94.5, 52],
    ],
    [105.5, 47.5],
  ],
  "mcu-bridge": [
    [
      [77, 61.5],
      [77, 92],
      [116.5, 92],
    ],
    [96.5, 87.5],
  ],
  "bridge-motor": [
    [
      [151.5, 92],
      [173.5, 92],
    ],
    [162.5, 87.5],
  ],
}
let n = 0
for (const c of records.filter((x) => x.type === "system_block_connection")) {
  const key = names[c.from_system_block_component_id] + "-" + names[c.to_system_block_component_id]
  assert.ok(paper[key], key)
  const [pts, label] = paper[key]
  Object.assign(c, { route: pts.map(xy), label_anchor_center: xy(label) })
  n++
}
assert.equal(n, Object.keys(paper).length)
const svg = convertCircuitJsonToSystemSvg(records, {
  includeVersion: false,
  width: 1300,
  colorOverrides: {
    componentFill: "#ffffff",
    componentStroke: "#111111",
    text: "#000000",
    secondaryText: "#000000",
    signal: "#000000",
    power: "#111111",
  },
})
writeFileSync(
  "generated/system-print.svg",
  svg
    .replaceAll('rx="1"', 'rx="0"')
    .replace(
      "</title>",
      "</title><style>.system-block-title{font-size:3.9px}.system-block-description{font-size:3.3px}.tscircuit-system text:not(.system-block-title,.system-block-description){font-size:3.45px}</style>",
    ),
)
