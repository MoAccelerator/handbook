import { datasheet as ds } from "tscircuit"
import { renderPages, type ProposalBody } from "./standard"
import cost from "./generated/costs.json"
import drive from "./inputs/drive.json"
import tests from "./inputs/observations.json"
import { seatZ } from "./hardware"
const fwRoot = `https://github.com/tscircuit/motorcontrol/tree/${drive.commit}/firmware-c/nema17-ss8812t`
const fwBlob = fwRoot.replace("/tree/", "/blob/")
const sources: Record<string, string> = {
  "PCB v0.6.3": "https://tscircuit.com/seveibar/nema17-usb-stepper?version=0.6.3#pcb",
  "Board TSX": "https://tscircuit.com/seveibar/nema17-usb-stepper?version=0.6.3#files",
  "Firmware v0.5.0": fwRoot,
  "Variant 2 CAD":
    "https://github.com/tscircuit/motorcontrol/tree/4faa26c262b3920a778762b9b1a473bad579511e/mechanical/nema17-variant-2",
  Motorcontrol: "https://motorcontrol.tscircuit.com/",
  "Serial protocol": `https://github.com/tscircuit/motorcontrol/blob/${drive.commit}/docs/protocol.md`,
  "Bridge code": fwBlob + "/ss8812.c",
  "Power checks": fwBlob + "/pd.h",
  Timer: fwBlob + "/phase-clock.h",
  "Firmware tests": fwBlob + "/tests/test.c",
  "PWR listing": "https://jlcpcb.com/partdetail/ShouHan-TYPE_C_16PIN_2MD_073/C2765186",
  "Connector drawing": "https://www.hestore.eu/en/prod_getfile.php?id=17786#page=7",
  "SS8812T, pp. 4, 10-12":
    "https://atta.szlcsc.com/upload/public/pdf/source/20220512/63C2AAFD199158A7C3A6952DFC99B1DC.pdf",
  "TI DRV8825": "https://www.ti.com/lit/ds/symlink/drv8825.pdf",
  "RP2040 v1.0.58": "https://tscircuit.com/imrishabh18/rp2040-motor-controller?version=1.0.58#pcb",
  "Wiring guide": "https://devices.tscircuit.com/docs/nema17-ch32/",
  "JST PH": "https://www.jst.com/products/crimp-style-connectors-wire-to-board-type/ph-connector/",
  "Bulk capacitor": "https://jlcpcb.com/partdetail/RS-VT1V101MCRE54/C19271225",
  Estimator: "https://github.com/tscircuit/circuit-json-to-jlcpcb-quote",
  "CLI v0.1.2516": "https://registry.npmjs.org/@tscircuit%2fcli/0.1.2516",
  "System blocks": "https://github.com/tscircuit/props/tree/main/lib/systemblock",
  "Assembly elements": "https://github.com/tscircuit/props/tree/main/lib/assembly",
  "tscircuit docs": "https://docs.tscircuit.com/",
}
const { factory, summary: s, fees, delivered, bom } = cost
const usd = (n: number, d = 4) => n.toFixed(d)
const vref = ((3.3 / 2) * drive.pwmRun) / drive.pwmPeriod
const peak = vref / (5 * 0.25)
const turns = tests.filter((t) => t.observed === "turned").length
const nParts = bom.reduce((a, r) => a + r.qty, 0)
const product: ProposalBody = {
  features: (
    <ds.list
      items={[
        "One two-phase bipolar stepper motor",
        "USB full-speed serial control through DATA",
        "Separate USB-C Power Delivery input through PWR",
        "3.3 V logic supply from either USB port",
        "CH32X035G8R6 and SS8812T dual H-bridge",
        "Full, half and quarter-step commands",
        "Up to 800 increments/rev with a 1.8° motor",
        "1 to 800 RPM speed commands",
        "Finite moves, continuous rotation and hold",
        `${Math.round(1000 * peak)} mA nominal peak current target per phase`,
        "Input fuse, reverse-current blocking and transient suppression",
        "Overtemperature shutdown and heartbeat timeout",
        "RGB status LED, buzzer and USB bootloader",
        "Four M3 mounting holes on a 31 mm square",
      ]}
    />
  ),
  applications: (
    <ds.list
      items={[
        "Computer-controlled motion on a test bench",
        "Positioning fixtures for light, repeatable loads",
        "Open-loop motion in automation prototypes",
      ]}
    />
  ),
  description: (
    <>
      <ds.p>
        The CH-NEMA17 mounts on the rear of a four-wire NEMA 17 motor. A host sends speed, direction
        and position commands over DATA. PWR supplies the motor bridge. Either port can power the
        logic.
      </ds.p>
      <ds.p>
        The CH32X035 negotiates USB power and sequences both windings. The SS8812T regulates winding
        current. Reported position counts commanded steps. The assembly has no shaft encoder.
      </ds.p>
      <ds.p>
        The unit includes a programmed board, a one-piece cover and four mounting screws. The user
        supplies the motor, PH lead, host, cables and USB-PD source.
      </ds.p>
      <ds.table
        caption="Product Information"
        widths={[40, 60]}
        columns={["Item", "Configuration"]}
        rows={[
          ["Model", "CH-NEMA17"],
          ["PCB", "v0.6.3, 4-layer FR-4"],
          ["Board size", "42.30 × 42.32 × 1.60 mm"],
          ["Firmware", `v${drive.version}, native C`],
          ["Housing", "Variant 2, translucent"],
          ["Product source", "product.circuit.tsx"],
        ]}
      />
    </>
  ),
  architecture: (
    <>
      <ds.image
        name="system"
        size="wide"
        src="generated/system-print.svg"
        alt="DATA and PWR feed the logic supply. PWR feeds the bridge through a fuse and diode. U1 controls the bridge and J1 connects the windings."
        caption="Power and signal paths"
      />
      <ds.p tone="note">
        Dashed lines carry power. Solid lines carry signals. For pin assignments, see{" "}
        <ds.ref to="interfaces" />.
      </ds.p>
    </>
  ),

  interfaces: (
    <>
      <ds.image
        name="pinout"
        size="wide"
        src="generated/plan.svg"
        alt="Component side. USB ports uppermost, DATA at left. J1 pin 1 is nearest the lower edge."
        caption="Component side, cover removed. Dimensions in mm."
      />
      <ds.table
        name="terminals"
        caption="Terminal Functions"
        widths={[19, 13, 17, 51]}
        columns={["Reference", "Pin", "Signal", "Function"]}
        rows={[
          [
            "J_USB",
            "USB-C",
            "DATA",
            "USB full-speed data and 5 V logic supply. Connect to the host.",
          ],
          [
            "J_MOTOR_USB",
            "USB-C",
            "PWR",
            "Motor supply. CC1 and CC2 connect to the PD controller in U1.",
          ],
          ["J1", "1", "A+", "Winding A, first end. DRIVER.AOUT1. Lowest pin in Figure 2."],
          ["J1", "2", "A−", "Winding A, second end. DRIVER.AOUT2."],
          ["J1", "3", "B+", "Winding B, first end. DRIVER.BOUT1."],
          ["J1", "4", "B−", "Winding B, second end. DRIVER.BOUT2."],
          [
            "Debug pads",
            "Left to right",
            "Programming",
            "3V3, SWDIO, SWCLK, RST, GND. View as in Figure 2.",
          ],
          [
            "SW_BOOT",
            "Pushbutton",
            "BOOT",
            "Hold while connecting DATA to enter the WCH USB loader.",
          ],
        ]}
        notes={[
          "J1 mates with a 2.0 mm pitch PHR-4 housing. Pins 1 and 2 carry winding A. Pins 3 and 4 carry winding B.",
        ]}
      />
    </>
  ),
  specifications: (
    <>
      <ds.table
        name="ratings"
        caption="Electrical and Timing Characteristics"
        testConditions="PCB v0.6.3 and firmware v0.5.0. Entries are design settings or component limits."
        widths={[25, 42, 8, 9, 8, 8]}
        columns={["Parameter", "Conditions", "Min", "Typ", "Max", "Unit"]}
        rows={[
          ["DATA supply", "USB VBUS, logic only", "", "5", "", "V"],
          ["Logic supply", "U3 output, nominal", "", "3.3", "", "V"],
          ["PWR voltage (1)", "9 V contract, firmware window before fuse", "8.7", "9", "9.5", "V"],
          ["Source capability (1)", "Advertised current at the 9 V profile", "0.5", "", "", "A"],
          ["Bridge supply (2)", "SS8812T VM pin, IC operating range", "8.2", "", "36", "V"],
          ["Current reference", "30% PWM duty, equal 10 kΩ divider", "", "0.495", "", "V"],
          ["Phase current (3)", "100% selection, 0.25 Ω sense resistor", "", "396", "", "mA"],
          ["Speed command", "200 full steps/rev, all supported modes", "1", "", "800", "RPM"],
          ["Heartbeat timeout", "Active motion or hold", "", "1.5", "", "s"],
          ["Supervision interval", "Maximum foreground gap during motion", "", "", "5", "ms"],
        ]}
        notes={[
          "(1) USB-PD firmware targets. Board input qualification is documented in Section 14.",
          "(2) The IC range does not define a board input rating. At 8.7 V, the fuse and diode have 0.5 V of combined margin.",
          "(3) Calculated peak setpoint. Continuous phase current and shaft speed under load have not been characterized.",
        ]}
      />
    </>
  ),

  operation: (
    <>
      <ds.p>
        <strong>Power path.</strong> D_VBUS and D_VM feed U3 through a diode OR. PWR reaches the
        bridge through a 3 A one-time fuse and an SS34 blocking diode. An SMAJ22CA and 100 µF
        capacitor sit across the motor rail. The ADC senses PWR before the fuse. VM is the voltage
        after the blocking diode.
      </ds.p>
      <ds.p>
        <strong>Current control.</strong> A 100 nF capacitor filters each divided PWM reference. The
        timer advances in quarter steps in all modes. Firmware selects winding polarity and 0%, 38%,
        71% or 100% current. Each phase has its own current shunt.
      </ds.p>
      <ds.code>{`VREF = 3.3 V × 10 kΩ / (10 kΩ + 10 kΩ) × ${drive.pwmRun} / ${drive.pwmPeriod} = ${vref.toFixed(3)} V
Ipeak = VREF / (5 × Rsense) = ${vref.toFixed(3)} V / (5 × 0.25 Ω) = ${peak.toFixed(3)} A`}</ds.code>
      <ds.image
        name="phase"
        src="generated/phase.svg"
        size="wide"
        caption="Normalized winding current commands over one electrical cycle"
        alt="Sixteen quarter-step commands. Solid trace is phase A, dashed trace is phase B. The signals are offset by four increments."
      />
      <ds.p>
        <strong>Fault response.</strong> Start requires a valid RT1 reading below 60 °C. The alarm
        threshold is 65 °C. Firmware disables the bridge at 75 °C or on sensor failure, nFAULT, USB
        loss, power loss or timeout. The SS8812T also provides overcurrent and thermal shutdown.
      </ds.p>
      <ds.p>
        <strong>Indication.</strong> D_STATUS shows yellow while waiting for power, green when ready
        or holding, blue during commanded motion and red for an alarm or fault. Green can indicate
        energized windings.
      </ds.p>
    </>
  ),
  tradeoffs: (
    <>
      <ds.table
        caption="Design Comparison at Q100"
        columns={["Characteristic", "Proposed design", "Previous design"]}
        widths={[27, 35, 38]}
        rows={[
          ["Controller / bridge", "CH32X035 / SS8812T", "RP2040 / DRV8825"],
          ["Phase generation", "Controller sequences two phases", "STEP/DIR with internal indexer"],
          ["Supported commands", "Full, 1/2, 1/4", "Full through 1/16 in firmware, 1/32 in IC"],
          [
            "Finest increment (1.8° motor)",
            "0.45° (800 per revolution)",
            "0.1125° (3,200 per revolution)",
          ],
          ["Driver IC, USD per board", usd(cost.ss), usd(cost.drv)],
        ]}
      />
      <ds.p>
        The SS8812T saves ${usd(cost.drv - cost.ss, 2)} per board on the driver IC. Its finest
        command is four times coarser. Compare low-speed vibration, torque and loaded position error
        before selecting the lower-cost design.
      </ds.p>
    </>
  ),

  mechanical: (
    <>
      <ds.columns>
        <ds.group>
          <ds.image
            name="exploded"
            src="generated/explode.png"
            size="regular"
            caption="Exploded view, motor omitted"
            alt="Four M3 screws above the counterbores in the cover, component side of the PCB below. Dashed axes pass through MH1 to MH4."
          />
          <ds.p tone="note">
            The screw length is illustrative. All four heads bear on the cover. The motor threads
            lie below the PCB.
          </ds.p>
        </ds.group>
        <ds.group>
          <ds.table
            caption="Nominal Dimensions"
            columns={["Feature", "Dimension (mm)"]}
            widths={[58, 42]}
            rows={[
              ["PCB, width × height", "42.30 × 42.32"],
              ["PCB thickness", "1.60"],
              ["Hole pattern, X × Y", "31.00 × 31.00"],
              ["Plated holes MH1 to MH4", "4 × Ø3.30"],
              ["Cover, W × H × D", "42 × 42 × 10.20"],
              ["Roof / side wall", "2.00 / 1.40"],
              ["Bore / counterbore", "Ø3.60 / Ø6.60"],
              ["USB openings", "2 × 9.80 × 3.70"],
              ["USB center spacing", "13.00"],
              ["PH opening", "12.90 × 6.05"],
              ["Internal height", "8.20"],
              ["Capacitor height, max", "7.70"],
            ]}
          />
          <ds.image
            name="section"
            size="compact"
            src="generated/section.svg"
            alt="Cross section of the head, cover foot and PCB showing the 5.60 mm seat and 1.60 mm board thickness."
            caption="Fastener section, dimensions in mm"
          />
          <ds.p tone="note">
            PCB midplane is Z = 0. The component face is at Z = +0.80 mm. Seat centers are at X, Y =
            ±15.50 mm and Z = +{seatZ.toFixed(2)} mm.
          </ds.p>
        </ds.group>
      </ds.columns>
      <ds.p>
        <strong>Fastener length.</strong> Add the actual insulation or spacer thickness and required
        thread engagement to the 7.20 mm stack under the head (5.60 mm cover seat + 1.60 mm PCB).
        Thread depth and torque depend on the motor.
      </ds.p>
    </>
  ),
  assembly: (
    <>
      <ds.columns>
        <ds.group>
          <ds.image
            name="fitted"
            src="generated/fit.png"
            size="compact"
            caption="Completed assembly"
            alt="The one-piece cover seats on four PCB pads. The two USB openings and J1 opening face outward."
          />
          <ds.p tone="note">
            The 2 mm roof covers BOOT and D_STATUS. The one-piece cover uses translucent material
            for the indicator.
          </ds.p>
        </ds.group>
        <ds.group>
          <ds.list
            ordered
            items={[
              "Program through the DATA port before installing the cover. BOOT sits under the roof.",
              "Align MH1 to MH4 with the motor’s 31 mm mounting pattern. Face the components away from the motor.",
              "Lower the cover vertically with its two USB slots over DATA and PWR and its side opening over J1. The four feet rest on the plated pads.",
              "Insert four M3 screws from above the cover, through the PCB and into the motor. The heads seat in the cover counterbores.",
            ]}
          />
        </ds.group>
      </ds.columns>
      <ds.p tone="note">
        For removal, withdraw all four screws before lifting the cover. The reference surfaces and
        removal order are defined in hardware.tsx.
      </ds.p>
    </>
  ),

  bom: (
    <ds.table
      name="parts"
      caption="Component Cost per Board at Q100 (USD)"
      testConditions="Quantities are fitted per board. Each price is the billed line total divided by 100 boards. Select a part ID to open its catalog page."
      widths={[28, 17, 24, 13, 6, 12]}
      columns={[
        "Reference designators",
        "Part or value",
        "Manufacturer part no.",
        "LCSC",
        "Qty",
        "USD / board",
      ]}
      rows={[
        ...bom.map((r) => [r.refs.join(", "), r.name, r.mpn, r.lcsc, r.qty, usd(r.cost)]),
        ["Total", `${bom.length} lines`, "", "", nParts, usd(s.parts)],
      ]}
      notes={[
        "U_ENCODER, C_ENCODER and C_ENCODER_BULK are omitted. R_ENC_SDA and R_ENC_SCL are fitted.",
        "Totals use unrounded prices. RT1 and C_MOTOR_BULK link to JLCPCB. All other IDs link to LCSC.",
      ]}
    />
  ),
  cost: (
    <>
      <ds.table
        name="pricing"
        caption="Cost Summary per Board at Q100 (USD)"
        testConditions="22 Dec 2026 estimate. Four-layer, 1.6 mm FR-4, lead-free HASL, one-sided Standard PCBA. US delivery model."
        columns={["Category", "Cost basis", "USD / board"]}
        widths={[21, 65, 14]}
        rows={[
          [
            "Fabrication",
            `PCB ${usd(fees.pcb_base)}, finish ${usd(fees.lead_free_hasl)}, file review ${usd(fees.confirm_production_file)}`,
            usd(s.fabrication),
          ],
          [
            "Assembly",
            `Setup ${usd(fees.setup)}, stencil ${usd(fees.stencil)}, feeders ${usd(fees.feeder_loading)}, SMT ${usd(fees.smt_placement)}, pack and review ${usd(fees.packaging + fees.confirm_parts_placement)}`,
            usd(s.assembly),
          ],
          ["Components", "27 billed lines from Table 6", usd(s.parts)],
          [
            "Factory PCBA",
            `Estimated range ${usd(cost.low, 2)} to ${usd(cost.high, 2)} per board`,
            usd(factory),
          ],
          [
            "Freight",
            "DHL Express, 4.911 kg estimated packed weight for 100 boards",
            usd(s.shipping),
          ],
          [
            "Import and tax",
            `Duty ${usd(s.import_taxes)}, carrier fee ${usd(s.disbursement_fee)}, sales tax ${usd(s.sales_tax)} at 8.625%`,
            usd(s.import_taxes + s.disbursement_fee + s.sales_tax),
          ],
          ["Delivered PCBA", "Factory PCBA plus estimated freight, fees and taxes", usd(delivered)],
          [
            "Finished unit",
            "Add cover, four screws, programming, assembly, test, yield loss and retail packing.",
            "Unquoted",
          ],
        ]}
        notes={[
          "The motor, harness, USB cables, power supply and host are external to the unit.",
          "Pricing uses PCB v0.6.3. Freight, duties and tax are estimates for the modeled US destination.",
        ]}
      />
    </>
  ),

  bringup: (
    <ds.p>
      Hold <strong>BOOT</strong> while plugging the USB cable into <strong>DATA</strong>, then
      release BOOT. Run <code>wchisp flash nema17.bin</code>.
    </ds.p>
  ),
  verification: (
    <ds.table
      caption="Verification Record"
      columns={["Item", "Evidence", "Remaining qualification"]}
      widths={[17, 44, 39]}
      rows={[
        [
          "Power input",
          "The PWR receptacle (C2765186) is listed at 5 V. Firmware requests 9 V for motor operation.",
          "Documented 9 V capability for the fitted receptacle or a qualified replacement.",
        ],
        [
          "Phase current",
          "The 396 mA target uses 0.495 V at VREF. The SS8812T specifies reduced accuracy below 1 V.",
          "Winding current and temperature at the proposed load and duty cycle.",
        ],
        [
          "Mechanical fit",
          "The CAD insertion path clears 58 component envelopes with 0.35 mm margin. The bulk capacitor has 0.50 mm nominal roof clearance.",
          "Fit of the printed cover, fastener engagement, access to J1 and LED visibility.",
        ],
        [
          "Firmware",
          "Native v0.5.0 host tests passed with simulated peripherals. The 20 powered fixture passes used v0.4.1.",
          "Performance of the v0.5.0 build on qualified hardware under load.",
        ],
        [
          "Motion",
          `All ${tests.length} boards completed the v0.5.0 test routine. Rotation was observed on ${turns} boards. One observation is missing.`,
          "Rotation on the remaining board and measured shaft speed and torque.",
        ],
        [
          "PCB release",
          "The TSX rebuild preserves all 245 source connections. It has 126 vias compared with 127 in v0.6.3.",
          "The published v0.6.3 layout is the source for the PCB model and estimate.",
        ],
      ]}
    />
  ),
  references: (
    <>
      <ds.links
        items={[
          "PCB v0.6.3",
          "Board TSX",
          "Firmware v0.5.0",
          "Serial protocol",
          "Variant 2 CAD",
          "SS8812T, pp. 4, 10-12",
          "PWR listing",
          "Connector drawing",
          "TI DRV8825",
          "RP2040 v1.0.58",
          "Motorcontrol",
          "JST PH",
          "Bulk capacitor",
          "Estimator",
        ].map((k) => [k, sources[k]] as [string, string])}
      />
      <ds.p tone="note">
        <strong>Rev D, 23 Dec 2026.</strong> Removed the source listing and renumbered the sections
        and tables. The proposed design retains the CH32X035 and SS8812T. A repeat order depends on
        PWR qualification.
      </ds.p>
    </>
  ),
}

export default function ProductDatasheet() {
  return (
    <ds.document
      part="CH-NEMA17"
      title="CH-NEMA17 USB-C Stepper Motor Controller"
      revision="D"
      date="2026-12-23"
      paperSize="letter"
      author="tscircuit"
      logo={{ src: "assets/wordmark.svg", alt: "tscircuit", href: "https://tscircuit.com" }}
      source={{ code: "Product proposal", edition: "PCB v0.6.3", url: sources["Board TSX"] }}
    >
      {renderPages(product)}
    </ds.document>
  )
}
