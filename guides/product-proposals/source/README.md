# Product proposals | Rev D

[Combined example and guidelines](guide.html) · [Product-only edition](sample.html) · [Blank datasheet TSX](template.tsx) · [Planning brief](PROPOSAL-TEMPLATE.md) · [Test record](TEST-RECORD.csv)

The product uses six US Letter pages. A seventh sheet gives the authoring rules and links each section to its example. The first sheet contains features, applications, a description and a system diagram. Section 13 contains only the steps needed to program the device. Section 14 records qualification results.

## One outline for every product

[standard.tsx](standard.tsx) defines the 15 section names, order, author prompts and page groups. The worked example, blank document and [guide](guide.tsx) import this outline. Use product-specific names in the values and figures. The compiler checks all section titles and numbers.

| Page | Sections | What to put there |
|---|---|---|
| 1 | 1 to 4 | Functions, applications, description, product information and native system diagram |
| 2 | 5 to 6 | Pin assignments, wiring view, electrical and timing limits |
| 3 | 7 to 8 | Functional description, equations and design comparison |
| 4 | 9 to 10 | Fitted and exploded views, dimensioned section, installation and removal |
| 5 | 11 | Bill of materials with direct part links and per-board prices at Q100 |
| 6 | 12 to 15 | Unit cost, programming, qualification, sources and revision history |

## Start a proposal

1. Copy [template.tsx](template.tsx) into a new project's [proposal.tsx](proposal.tsx). Fill the native `datasheet` elements and metadata. Copy the Markdown brief before filling it in. The build regenerates the blank copy.
2. In [product.circuit.tsx](product.circuit.tsx), import the board, [system](system.tsx), [hardware](hardware.tsx) and datasheet. Put the system page inside the board. Attach the datasheet and hardware to the same `assembly.device`.
3. Bind system nodes to PCB references. In the example, [MOTOR_B_PLUS](board/lib/power-routes.tsx) connects DRIVER.BOUT1 to J1 pin 3. Follow J1 from Figure 2 and Table 2 to the [priced BOM](generated/q100-per-board.csv) and its part page.
4. Replace the reference data, geometry, figures and estimate for the new revision. For each LCSC code, add the manufacturer part number and direct product page to the [part list](inputs/part-pages.json). Update the sample's checks for hashes, physical interfaces, system routing, assembly and prices. The check scripts enforce the CH-NEMA17 values until those expectations change.
5. Use [figures.tsx](figures.tsx) for line drawings and [sheet.css](sheet.css) for print dimensions. Keep common headings, add detail inside each section and adjust page breaks for longer products. Inspect the export at 100%.

## Reproduce this example

Use Bun, Node.js and Google Chrome from the kit root. The original build used Bun 1.4.2 and Node.js 26.4.0. Set `CHROME_PATH` for another Chromium installation. An initial dependency or model download can require a connection. The prebuilt HTML and figures work offline when kept together.

```sh
bun install --frozen-lockfile
bun run check
bun run pdf
```

- `check` reconciles the quote, type-checks the project, compiles the complete product with `tsci`, validates placement and connectivity, and renders the system diagram. It compares all the embedded datasheet records with the standalone compilation.
- `pdf` recompiles the three native documents and writes `guide.html`, `sample.html`, `product-proposals.pdf` and `CH-NEMA17.pdf`. It checks for missing assets, broken internal targets, horizontal overflow and footer clearance. Run `check` again after source changes to refresh the complete product.
- [The print adapter](tools/compose.tsx) reads native Circuit JSON blocks and preserves the author-specified page breaks. It uses a compact, monochrome print stylesheet and Chrome for PDF output. The stock tscircuit SVG renderer also accepts the records. Its default pagination differs.
- The [complete Circuit JSON](dist/product/circuit.json) includes the assembly and the product datasheet. The [sample](dist/datasheets/proposal.circuit.json), [authoring guide](dist/datasheets/guide.circuit.json) and [blank template](dist/datasheets/template.circuit.json) are also available as separate documents. Asset paths resolve from the kit root.
- The [native system SVG](dist/product/system.svg) and [print diagram](generated/system-print.svg) use the same compiled nodes and links. [The layout script](tools/system-print.mjs) adjusts paper positions, paths and label centers before invoking the system renderer.

## What is pinned

| Input | Source and role |
|---|---|
| [Board](inputs/board.circuit.json) | [seveibar/nema17-usb-stepper v0.6.3](https://tscircuit.com/seveibar/nema17-usb-stepper?version=0.6.3#files), release `4bc13ce2-5853-4fcf-aa6d-133ebccc79be`. This is the frozen source of the PCB mesh and price. |
| [TSX](board/index.circuit.tsx) | The v0.6.3 source with support for a child system page, a keyed fragment, compatible connector types and a CAD clearance proxy for C_MOTOR_BULK. |
| [Firmware](https://github.com/tscircuit/motorcontrol/tree/12c9a993538d6410e79127e741e69366737ed338/firmware-c/nema17-ss8812t) | Native v0.5.0 for CH32X035G8R6 and SS8812T. [Drive table](inputs/drive.json) and [host test output](inputs/host-test.txt). |
| [Cover](mechanical/nema17-variant-2/build-cad.py) | [Motorcontrol Variant 2](https://github.com/tscircuit/motorcontrol/tree/4faa26c262b3920a778762b9b1a473bad579511e/mechanical/nema17-variant-2). Print-oriented [STL](assets/cover.stl) and [STEP](assets/cover.step). |
| [Comparator](inputs/drv-line.json) | DRV8825 line from [imrishabh18/rp2040-motor-controller v1.0.58](https://tscircuit.com/imrishabh18/rp2040-motor-controller?version=1.0.58#pcb), quoted on the same Q100 basis. Only the driver IC enters the comparison. |

**Review only.** The rebuild matches the PCB outline, placements, 216 surface pads, 12 plated holes and 245 source traces after resolving port IDs. The router produced different copper, including 126 vias in the review build and 127 in the release. Keep the released Circuit JSON immutable. Do not use this review build as fabrication data.

**Qualification basis.** The [PWR component listing](https://jlcpcb.com/partdetail/ShouHan-TYPE_C_16PIN_2MD_073/C2765186) specifies 5 V. The firmware requests 9 V. Section 14 records this discrepancy and distinguishes the calculated 396 mA phase target from measured winding current.

## Cost trail

[The frozen estimator output](inputs/quote.json) preserves the source order data. The proposal and [CSV](generated/q100-per-board.csv) report USD per board at 100 fabricated and 100 assembled. [The pricing script](tools/quote.mjs) checks 58 fitted references against 27 unique lines, divides each billed line by 100 and reconciles the parts and factory totals. The sales tax, import and shipping assumptions are estimates. Quoting is separate from ordering.

Each native datasheet table stores LCSC codes as text. The print adapter links each code to its verified part page in HTML and PDF. The CSV includes the same URLs under `Part page`. The bulk capacitor C19271225 and thermistor C95939 use JLCPCB part pages because the corresponding LCSC pages were unavailable.

To request a fresh planning estimate, run `bun tools/quote.mjs --refresh`. The command writes `generated/refreshed-quote.json` for review. The pinned CLI rejects two inactive `covered_with_solder_mask: false` fields on inner copper pours. The script removes just those fields on a temporary quote copy. Reprice the comparison on the same date and review fees, stock, rotations and any changes to the costing rules before replacing the snapshots.

## Assembly and render assets

[The hardware definition](hardware.tsx) uses the board midplane as Z = 0 mm. The component face is at +0.8 mm. The four seats are at +6.4 mm and the roof exterior is at +11 mm. The drawing uses 12 mm M3 proxies. Measure motor threads, interface thickness and engagement before choosing length or torque. The cover colour illustrates the geometry. Confirm visibility in a translucent print.

To regenerate the cover and run the insertion, mating and fastener checks, use Python 3.12 with CadQuery 2.7.0, trimesh 5.2.2 and networkx 3.7.

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install cadquery==2.7.0 trimesh==5.2.2 networkx==3.7
.venv/bin/python mechanical/nema17-variant-2/build-cad.py
```

The CAD script checks 57 component boxes and the capacitor courtyard at 7.7 mm seated height. It writes to `dist/assets/nema17-variant-2`. The rebuilt STL matched the pinned mesh byte for byte. CAD clearance is nominal. Printed fit, cable access, insulation and LED visibility need a physical check.

The [board GLB](assets/board.glb) comes from the frozen release. The GLB omits the bulk capacitor, so [the renderer](tools/render.py) adds a simplified body at the TSX position. Screw heads and threads are illustrative. Blender reads the cover, bolt locations and removal offsets from the compiled assembly. Pre-rendered images are included. To render them again after compiling, use Blender with Cycles.

```sh
for view in hero top fit explode front
do
  blender -b -t 6 --python-exit-code 1 -P tools/render.py -- "$view" 1140
done
bun run pdf
```

## Evidence

- [v0.5.0 bench observations](inputs/observations.json) use anonymous sample numbers for eight distinct boards. All routines completed. Seven turns were recorded and one observation is empty. The log establishes no shaft speed or torque.
- [Earlier fixture runs](inputs/fixture-history.csv) preserve the original firmware labels. The 20 passes on v0.4.1 are historical.
- [Host tests](inputs/host-test.txt) exercise native firmware against simulated peripherals. To repeat them, open the linked Motorcontrol revision at the repository root and run the following commands.

```sh
target=firmware-c/nema17-ss8812t
cc -std=c11 -Wall -Wextra -Werror -Wno-unused-parameter -fsanitize=undefined \
  -I"$target/tests" "$target/tests/test.c" -o test-ss8812t
./test-ss8812t
```
