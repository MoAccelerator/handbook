// Checks for the CH NEMA17 worked example. Update expected values for a new design.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createHash } from "node:crypto"

const read = (path) => JSON.parse(readFileSync(path, "utf8"))
const pinned = read("inputs/board.circuit.json")
const build = read("dist/product/circuit.json")
const of = (type, db = build) => db.filter((x) => x.type === type)
const hash = (file) => createHash("sha256").update(readFileSync(file)).digest("hex")
const near = (v, expected) => assert.ok(Math.abs(v - expected) < 1e-5, `${v} != ${expected}`)

assert.equal(
  hash("inputs/board.circuit.json"),
  "572cf7b70817c82c8dc5092b8104d8505c9324011f6f3311432044bda2ebf912",
)
assert.equal(
  hash("assets/board.glb"),
  "825ce9feacf9f35efe3a0ecdf4d33d37c8bdcbc1ca6069a422b3a27a05132409",
)
assert.equal(
  hash("assets/cover.stl"),
  "4832ccebaade9794d0495fd370547bb26e4deccc1070d4bfbf4d2d3a575e41ec",
)
assert.deepEqual(
  build.filter((x) => /_(error|warning)$/.test(x.type)).map((x) => x.type),
  [],
)
for (const t of ["pcb_board", "pcb_smtpad", "pcb_plated_hole"])
  assert.deepEqual(of(t), of(t, pinned), t)
const releaseParts = of("source_component", pinned)
assert.deepEqual(of("source_component").slice(0, releaseParts.length), releaseParts)
const placed = (db) =>
  of("pcb_component", db).map(({ supplier_pin1_location_map, ...rest }) => rest)
assert.deepEqual(placed(build), placed(pinned), "Board population and placement")
// Generated via port numbers can differ. Compare each endpoint by part and port name.
function endpoints(db) {
  const ports = new Map(
    of("source_port", db).map((p) => [p.source_port_id, [p.source_component_id, p.name]]),
  )
  return of("source_trace", db).map(({ connected_source_port_ids, ...rest }) => ({
    ...rest,
    ends: (connected_source_port_ids ?? []).map((k) => {
      assert.ok(ports.has(k), k)
      return ports.get(k)
    }),
  }))
}
assert.deepEqual(endpoints(build), endpoints(pinned), "Source trace endpoints")
assert.equal(
  of("source_trace").find((t) => t.name === "MOTOR_B_PLUS").display_name,
  ".DRIVER > .BOUT1 to .J1 > .pin3",
)
console.log(
  "Release match for outline, placements,",
  of("pcb_smtpad").length,
  "pads,",
  of("pcb_plated_hole").length,
  "plated holes and",
  endpoints(build).length,
  "source traces.",
)

const names = new Map(of("source_component").map((x) => [x.source_component_id, x.name]))
const pcb = new Map(
  of("pcb_component").map((x) => [x.pcb_component_id, names.get(x.source_component_id)]),
)
const blocks = of("system_block_component")
const paths = of("system_block_connection")
assert.equal(blocks.length, 8)
assert.equal(paths.length, 10)
for (const block of blocks) {
  assert.ok(block.pcb_component_ids.length)
  for (const id of block.pcb_component_ids) assert.ok(pcb.get(id), block.name)
}
for (const path of paths) {
  assert.ok(path.label)
  for (const key of [path.from_system_block_component_id, path.to_system_block_component_id])
    assert.ok(blocks.some((x) => x.system_block_component_id === key))
}

const cad = new Map(of("cad_component").map((x) => [names.get(x.source_component_id), x]))
const cover = cad.get("COVER")
assert.equal(cover.model_stl_url, "./assets/cover.stl")
near(cover.position.z, 11)
const seats = of("cad_reference_surface")
assert.equal(seats.length, 4)
const bolts = []
for (const seat of seats) {
  assert.equal(seat.source_component_id, cover.source_component_id)
  const hole = of("pcb_plated_hole").find((h) => pcb.get(h.pcb_component_id) === seat.name)
  const bolt = cad.get("B_" + seat.name)
  assert.equal(bolt.model_stl_url, "./assets/m3-envelope.stl")
  for (const axis of ["x", "y"]) {
    near(seat.center[axis], hole[axis])
    near(bolt.position[axis], hole[axis])
  }
  near(seat.center.z, 6.4)
  near(bolt.position.z, 6.4)
  bolts.push(bolt.cad_component_id)
}
assert.equal(new Set(bolts).size, 4)
const stages = of("cad_explosion_stage").sort((a, b) => a.order - b.order)
assert.deepEqual(
  stages.map((s) => s.name),
  ["CH_NEMA17.withdraw", "CH_NEMA17.uncover"],
)
for (const [i, ids] of [bolts, [cover.cad_component_id]].entries()) {
  const stage = stages[i]
  const move = of("cad_explosion_move").find(
    (m) => m.cad_explosion_stage_id === stage.cad_explosion_stage_id,
  )
  assert.deepEqual(new Set(stage.cad_component_ids), new Set(ids))
  assert.deepEqual(
    new Set(move.targets.map((t) => t.cad_component_id).filter(Boolean)),
    new Set(ids),
  )
  near(move.translation.z, [82, 36][i])
}
console.log(
  "Verified 8 system blocks, 10 connections, all four M3 seats and both explosion stages.",
)
console.log(
  "Review build only. PCB renders and quote use published v0.6.3.",
  "Via counts (release / review):",
  of("pcb_via", pinned).length,
  "/",
  of("pcb_via").length,
)
