// Copy this file. Replace the prompts with datasheet content and point the print
// script at the copy. Shared headings and page groupings live in standard.tsx.
import { datasheet as ds } from "tscircuit"
import { renderPages, type ProposalBody } from "./standard"

const content: ProposalBody = {
  features: (
    <ds.list items={["[Supported function with quantitative limit]", "[Supported modes]"]} />
  ),
  applications: <ds.list items={["[Use, environment and load]"]} />,
  description: (
    <>
      <ds.p>[Describe the product, the user and all external equipment.]</ds.p>
      <ds.table
        caption="Product Information"
        columns={["Item", "Configuration"]}
        rows={[
          ["Model", "[Identifier]"],
          ["Board", "[Package and version]"],
          ["Firmware", "[Commit]"],
          ["Housing", "[Revision]"],
          ["Included items", "[Names and counts]"],
        ]}
      />
    </>
  ),
  architecture: (
    <>
      <ds.p>
        [Insert the system diagram compiled from systemblock.page and label signal direction and
        power paths.]
      </ds.p>
      {/* <ds.image src="generated/system-print.svg" size="wide" caption="Functional paths" alt="Describe the connections."/> */}
    </>
  ),
  interfaces: (
    <ds.table
      caption="Terminal Functions"
      columns={["Ref / pin", "Signal", "Direction", "Function and mating part"]}
      rows={[["[ID]", "[Net]", "[In/out]", "[Function]"]]}
    />
  ),
  specifications: (
    <ds.table
      caption="Electrical Characteristics"
      columns={["Parameter", "Conditions", "Min", "Typ", "Max", "Unit"]}
      rows={[["[Limit]", "[Conditions and evidence]", "", "", "", "[Unit]"]]}
    />
  ),
  operation: (
    <ds.p>
      [Describe operational states, controls, power paths, protection, governing equations and how
      to recover.]
    </ds.p>
  ),
  tradeoffs: (
    <ds.table
      caption="Options at Q100"
      columns={["Choice", "Baseline", "Proposal", "USD change / board", "Consequence and check"]}
      rows={[["[Change]", "[Old]", "[New]", "[Delta]", "[Tradeoff]"]]}
    />
  ),
  mechanical: (
    <ds.p>
      [Insert installed, exploded and section drawings. Give dimensions, fit, hardware, material and
      tolerance.]
    </ds.p>
  ),
  assembly: (
    <ds.list
      ordered
      items={[
        "[Assembly datum and orientation]",
        "[Install each part, identify its mating face]",
        "[Fastener direction, engagement and tool access]",
      ]}
    />
  ),
  bom: (
    <ds.table
      caption="Billed Components per Board at Q100"
      name="parts"
      columns={["Refs", "Part or value", "Manufacturer part no.", "LCSC", "Qty", "USD / board"]}
      rows={[["[Refs]", "[Value]", "[MPN]", "[ID]", "[Qty]", "[Billed cost / 100]"]]}
    />
  ),
  cost: (
    <ds.table
      caption="Unit Cost at Q100"
      columns={["Category", "Basis", "USD per board or unit"]}
      rows={[
        "Fabrication",
        "Assembly",
        "Parts",
        "Factory PCBA",
        "Freight, import, tax",
        "Delivered PCBA",
        "Hardware and harness",
        "Labor, test, yield, packing",
        "Finished unit",
      ].map((k) => [k, "[Source and allocation]", "[Value or open]"])}
    />
  ),
  bringup: (
    <ds.p>
      [Enter the bootloader using the device-specific port and button sequence. Include the flash
      command only if required.]
    </ds.p>
  ),
  verification: (
    <ds.table
      caption="Evidence"
      columns={["Test", "Revision and sample", "Result", "Remaining qualification"]}
      rows={[["[Method]", "[Setup, count]", "[Measurement]", "[Required evidence]"]]}
    />
  ),
  references: <ds.p>[Link the sources, date, revision changes and action requested.]</ds.p>,
}
export default function Proposal() {
  return (
    <ds.document
      part="PART-ID"
      title="Product name"
      author="tscircuit"
      revision="A"
      date="2026-12-23"
      paperSize="letter"
      logo={{ src: "assets/wordmark.svg", alt: "tscircuit" }}
    >
      {renderPages(content)}
    </ds.document>
  )
}
