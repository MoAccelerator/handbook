# Product proposals

[Read the proposal and authoring guidelines](Product-Proposals.pdf) · [CH-NEMA17 sample](CH-NEMA17.pdf) · [Download the source kit](Product-Proposal-Kit.zip)

Use the [product proposal worksheet](../product-proposal.md) to assess demand and pricing. Use this guide to write the full engineering proposal.

Pages 1–6 show a complete proposal. Page 7 lists the 15 standard sections and links each one to its example.

## Start a proposal

1. Copy the [planning brief](source/PROPOSAL-TEMPLATE.md) and [TSX template](source/template.tsx). Keep the [shared headings and order](source/standard.tsx).
2. Define the board, interfaces and fitted hardware in the [product entry point](source/product.circuit.tsx). Use the [worked example](source/proposal.tsx) and [authoring guide](source/guide.tsx) for reference.
3. Link each BOM line to its part page. Include a [priced BOM](source/generated/q100-per-board.csv) and a [test record](source/TEST-RECORD.csv) with the proposal.

## Source and reproduction

The [source directory](source/) contains the unpacked kit. Its [build instructions](source/README.md) cover the PDF export, CAD, rendering, pricing and test data.

| Material | Files |
|---|---|
| Electrical design | [Board TSX](source/board/index.circuit.tsx) · [System diagram](source/system.tsx) · [Released PCB data](source/inputs/board.circuit.json) |
| Mechanical design | [Assembly TSX](source/hardware.tsx) · [Cover generator](source/mechanical/nema17-variant-2/build-cad.py) · [STEP](source/assets/cover.step) · [STL](source/assets/cover.stl) |
| Firmware and evidence | [Pinned firmware source](https://github.com/tscircuit/motorcontrol/tree/12c9a993538d6410e79127e741e69366737ed338/firmware-c/nema17-ss8812t) · [Inputs and test results](source/inputs/) |
| Document generation | [Figures](source/figures.tsx) · [Styles](source/sheet.css) · [Build tools](source/tools/) · [Circuit JSON](source/dist/datasheets/) |

To refresh the two PDFs and ZIP from a checkout, run `python3 rebuild.py` in this directory. The script uses Bun, Node.js and Chrome. Stage new source files before rebuilding so the ZIP includes them.
