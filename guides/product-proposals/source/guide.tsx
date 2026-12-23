import { datasheet as ds } from "tscircuit"
import { outline } from "./standard"

export default function Guide() {
  return (
    <ds.document
      part="PRODUCT PROPOSALS"
      title="Product Proposal Authoring Guidelines"
      date="2026-12-23"
      revision="D"
      paperSize="letter"
      sectionNumbering="none"
      author="tscircuit"
      logo={{ src: "assets/wordmark.svg", alt: "tscircuit", href: "https://tscircuit.com" }}
    >
      <ds.page name="authoring">
        <ds.p>
          Use these headings in order. Put product-specific details inside each section. Give a
          reason for any inapplicable section. The section names link to the worked example.
        </ds.p>
        <ds.table
          name="standard"
          caption="Standard Section Order and Required Content"
          columns={["No.", "Section", "Required content"]}
          widths={[6, 29, 65]}
          rows={outline.map(([, title, prompt], i) => [i + 1, title, prompt])}
        />
        <ds.section title="Authoring in TSX">
          <ds.columns>
            <ds.group>
              <ds.p>
                Define the shipped assembly in <code>product.circuit.tsx</code>. Use{" "}
                <code>assembly.device</code> for the product and <code>systemblock.page</code>{" "}
                inside the board. Resolve each block to a PCB reference.
              </ds.p>
              <ds.p>
                Attach fasteners to the bearing faces in the fitted model. Model the actual removal
                order in <code>assembly.explosion.stage</code>. Check tool clearance, cable access
                and indicator visibility.
              </ds.p>
            </ds.group>
            <ds.group>
              <ds.p>
                Copy <code>template.tsx</code> and fill the section bodies. The{" "}
                <code>datasheet</code> namespace and <code>standard.tsx</code> supply the document
                structure. Share source data across figures, limits and cost tables.
              </ds.p>
              <ds.code>{`import { datasheet as ds } from "tscircuit"
<ds.table caption="Supply Characteristics"
  columns={["Parameter", "Typ", "Unit"]}
  rows={[["Logic supply", 3.3, "V"]]} />`}</ds.code>
            </ds.group>
          </ds.columns>
        </ds.section>
        <ds.section title="Review and Release">
          <ds.p>
            Match the system diagram, board and priced BOM to one release. Trace a connection
            through its net, pin and part page. Divide billed line totals by 100. Count fixed fees
            once.
          </ds.p>
          <ds.p>
            Limit Section 13 to one or two sentences about programming. Omit general bench
            instructions. Put limits in Section 6 and supporting evidence in Section 14.
          </ds.p>
          <ds.p>
            Print at 100%. Deliver the product PDF, TSX, CAD, priced BOM and test record together.
          </ds.p>
        </ds.section>
      </ds.page>
    </ds.document>
  )
}
