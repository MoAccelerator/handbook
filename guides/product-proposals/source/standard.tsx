import { datasheet as ds } from "tscircuit"
import type { ReactElement } from "react"

// Section IDs, order, headings and author prompts are shared by all products.
// Add supporting detail within the existing sections. Presentation is separate.
export const outline = [
  [
    "features",
    "Features",
    "List supported functions and settings with units. Distinguish software commands from measured performance.",
  ],
  ["applications", "Applications", "Name the intended uses, load and operating environment."],
  [
    "description",
    "Description",
    "State the function, configuration, supplied parts and external equipment. Identify each revision.",
  ],
  [
    "architecture",
    "Functional Block Diagram",
    "Render systemblock.page from TSX. Label directions, rails and interfaces. Bind blocks to actual component references.",
  ],
  [
    "interfaces",
    "Pin Configuration and Functions",
    "Give the viewing direction, pin 1, pin assignments, mating parts, indicators, programming access and cable orientation.",
  ],
  [
    "specifications",
    "Specifications",
    "List conditions, min/typ/max, units and sources. Separate device ratings, operating targets, protections and measured limits.",
  ],
  [
    "operation",
    "Functional Description",
    "Explain control, power flow, modes, timing, limits and fault recovery. Show the governing calculation or waveform.",
  ],
  [
    "tradeoffs",
    "Design Tradeoffs",
    "Compare a baseline at the same quantity. Quantify cost, capability lost, effect on the user and the validation needed.",
  ],
  [
    "mechanical",
    "Mechanical Data",
    "Show fitted and exploded views and a dimensioned section. Specify datums, tolerances, materials, clearances and hardware.",
  ],
  [
    "assembly",
    "Assembly Instructions",
    "Give the fit, orientation, fastener engagement and access details specific to the assembly.",
  ],
  [
    "bom",
    "Bill of Materials",
    "Link every LCSC ID to its part page. Include references, manufacturer part number, fitted quantity and USD per board at Q100.",
  ],
  [
    "cost",
    "Unit Cost",
    "Separate fabrication, assembly, components, delivery, final hardware, test, yield and packing. Identify unquoted items.",
  ],
  [
    "bringup",
    "Bring-Up Procedure",
    "Give only the steps required to program the device. Name the port, boot sequence and flash command, if needed.",
  ],
  [
    "verification",
    "Verification and Qualification",
    "Record results by revision, sample size and conditions. Identify the specific measurement or rating still needed.",
  ],
  [
    "references",
    "References and Revision History",
    "Link the released design, source data, firmware, CAD and logs. State the decision requested and changes since the previous issue.",
  ],
] as const

export type SectionId = (typeof outline)[number][0]
export type ProposalBody = Record<SectionId, ReactElement>
export const pageSections = [
  ["features", "applications", "description", "architecture"],
  ["interfaces", "specifications"],
  ["operation", "tradeoffs"],
  ["mechanical", "assembly"],
  ["bom"],
  ["cost", "bringup", "verification", "references"],
] as const satisfies readonly (readonly SectionId[])[]

export function renderPages(content: ProposalBody) {
  function section(id: SectionId) {
    const [, title] = outline.find(([key]) => key === id)!
    return (
      <ds.section key={id} name={id} title={title}>
        {content[id]}
      </ds.section>
    )
  }
  return pageSections.map((sections, i) => (
    <ds.page key={i} name={`page-${i + 1}`}>
      {i === 0 ? (
        <ds.columns>
          <ds.group>
            {section("features")}
            {section("applications")}
          </ds.group>
          <ds.group>{section("description")}</ds.group>
        </ds.columns>
      ) : null}
      {sections.slice(i === 0 ? 3 : 0).map(section)}
    </ds.page>
  ))
}
