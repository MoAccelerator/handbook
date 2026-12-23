// Export an editable planning brief from the same records as the blank template.
import { writeFileSync } from "node:fs"
import { outline } from "../standard"

export function writeBrief(rows: any[]) {
  const out = [
    "# [Model] [Product name] | Rev [ ] | [Date]",
    "[Owner] · [Versioned product.circuit.tsx] · [PCB release] · [Firmware commit] · [Mechanical revision]",
    "Use the common section order. Replace prompts with product data. The section numbers match the authoring guide.",
  ]
  function children(b: any) {
    const id = b[b.type + "_id"]
    return rows.filter((r) => r.parent_datasheet_block_id === id).sort((a, b) => a.order - b.order)
  }
  function row(cells: (string | number)[]) {
    return "| " + cells.map((s) => String(s).replaceAll("|", "\\|")).join(" | ") + " |"
  }
  for (const [name, title, prompt] of outline) {
    const section = rows.find((x) => x.type === "datasheet_block_section" && x.name === name)
    out.push("## " + section.number + " " + title, "_" + prompt + "_")
    for (const b of children(section)) {
      const body = children(b)
      if (b.type === "datasheet_block_table") {
        out.push(
          [row(b.columns), row(b.columns.map(() => "---")), ...body.map((r) => row(r.cells))].join(
            "\n",
          ),
        )
      } else if (b.type === "datasheet_block_list") {
        out.push(body.map((item, i) => (b.ordered ? i + 1 + ". " : "- ") + item.text).join("\n"))
      } else if (b.type === "datasheet_block_paragraph") {
        out.push(body.map((x) => x.text).join(""))
      }
    }
  }
  out.push(
    "### Final checks",
    [
      "- [ ] Pin all design revisions. Keep the published PCB, 3D model, population and estimate consistent.",
      "- [ ] Check system and pin diagrams at full print size. Follow a net through the board, connector, BOM and supplier page.",
      "- [ ] Trace a fastener from its tool access to its thread. Verify the fitted geometry and the insertion path.",
      "- [ ] Match the component total to section 12 and show every cost in USD per board at Q100.",
      "- [ ] Keep bring-up to the programming sequence. Put ratings in section 6 and evidence in section 14.",
      "- [ ] Deliver the product PDF, versioned TSX, mechanical source, priced BOM and test record.",
    ].join("\n"),
  )
  writeFileSync("PROPOSAL-TEMPLATE.md", out.join("\n\n") + "\n")
}
