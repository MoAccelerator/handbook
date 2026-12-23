import { Fragment } from "react"
import { placementOf } from "./placement"

/**
 * Hand-routed copper for everything that carries motor current, plus the
 * ground stitching next to it. The autorouter only narrows power nets when
 * it runs out of room, so these are fixed before it starts and it routes the
 * signals around them.
 *
 * All coordinates here are absolute board mm. Layer changes use the named
 * vias below (a trace joins a via's .top or .bottom port), never inline path
 * vias: the ground pours do not clear the segment next to an inline via.
 * Inner layers are left to the ground pours and signal routing.
 *
 * Driver side, top to bottom along the SS8812T's right-hand pins:
 *   BVREF  under the package, up to its filter
 *   AVREF  under the package, up to its filter
 *   VMB    top trunk from the bulk capacitor
 *   BOUT1  top, to J1 pin 3
 *   ISENB  top, straight to the left shunt
 *   BOUT2  dives to the bottom layer, comes up beside J1 pin 4
 *   AOUT2  dives, comes up beside J1 pin 2
 *   ISENA  top, below and between the left shunt's pads to the right shunt
 *   AOUT1  dives, comes up beside J1 pin 1
 *   VMA    top stub into the local VMOTOR island, fed from the bottom-layer bus
 * The sense lines stay on one layer with no vias in the regulation path; the
 * winding outputs that have to cross them do it underneath.
 */

type Pt = { x: number; y: number }

/** Named vias: junctions and stitching. [x, y, hole, pad, connectsTo] */
const vias: Record<string, [number, number, number, number, string]> = {
  // VMOTOR bus: two vias at the bulk capacitor, one at the driver-side island
  V_VM_A: [7.3, -2.0, 0.4, 0.8, ".C_MOTOR_BULK > .pin1"],
  V_VM_B: [6.4, -2.0, 0.4, 0.8, ".C_MOTOR_BULK > .pin1"],
  V_VM_C: [9.7, -15.75, 0.4, 0.8, ".C_VM1 > .pin1"],
  // Winding outputs that change layer at the driver pins (staggered) and again beside J1
  V_BOUT2_DRV: [8.6, -11.425, 0.3, 0.5, ".DRIVER > .BOUT2"],
  V_AOUT2_DRV: [9.3, -12.075, 0.3, 0.5, ".DRIVER > .AOUT2"],
  V_AOUT1_DRV: [8.6, -13.375, 0.3, 0.5, ".DRIVER > .AOUT1"],
  V_J1_1: [11.4, -7.2, 0.3, 0.6, ".J1 > .pin1"],
  V_J1_2: [11.4, -5.2, 0.3, 0.6, ".J1 > .pin2"],
  V_J1_4: [11.4, -1.2, 0.3, 0.6, ".J1 > .pin4"],
  // Charge-pump bleed resistor: under the VMOTOR island on the bottom layer
  V_VCP_A: [8.12, -14.675, 0.3, 0.5, ".DRIVER > .VCP"],
  V_VCP_B: [11.8, -16.35, 0.3, 0.5, ".R_VCP > .pin1"],
  // Only a junction: lets the long ISENA run widen once it is clear of the driver pins
  V_ISENA_MID: [12.5, -13.0, 0.3, 0.6, ".DRIVER > .ISENA"],
  // PWR-port VBUS: the left contact joins the right one on the bottom layer
  V_PD_L: [4.2, 12.95, 0.4, 0.8, ".J_MOTOR_USB > .VBUS2"],
  V_PD_R: [10.0, 13.1, 0.4, 0.8, ".F_MOTOR_VBUS > .pin1"],
  // Ground returns for the power parts
  V_GND_BULK1: [3.0, -2.0, 0.4, 0.8, "net.GND"],
  V_GND_BULK2: [3.9, -2.0, 0.4, 0.8, "net.GND"],
  V_GND_TVS: [3.7, -17.6, 0.4, 0.8, "net.GND"],
  V_GND_VMBULK: [12.2, -20.0, 0.4, 0.8, "net.GND"],
  V_GND_VMB: [9.25, -7.55, 0.3, 0.5, "net.GND"],
  V_GND_SHB1: [15.3, -11.5, 0.4, 0.8, "net.GND"],
  V_GND_SHB2: [15.3, -12.4, 0.4, 0.8, "net.GND"],
  V_GND_SHA1: [19.4, -13.1, 0.4, 0.8, "net.GND"],
  V_GND_SHA2: [20.3, -13.1, 0.4, 0.8, "net.GND"],
  V_GND_U3: [2.85, 7.25, 0.3, 0.6, "net.GND"],
}

// Thermal vias in the SS8812T exposed pad, down to the inner and bottom ground copper.
const driverThermalVias: Array<[number, number]> = [3.6, 5.0].flatMap((x) =>
  [-13.0, -11.75, -10.5].map((y) => [x, y] as [number, number]),
)

const anchorOf = (portSelector: string) => {
  const name = portSelector.split(">")[0]!.trim().replace(/^\./, "")
  const via = vias[name]
  if (via) return { x: via[0], y: via[1], rotation: 0 }
  return placementOf(name)
}

/** pcbPath points are local to the part that owns the `from` port; convert from board mm. */
const path = (from: string, pts: Pt[]) => {
  const a = anchorOf(from)
  const t = (-a.rotation * Math.PI) / 180
  return pts.map((p) => {
    const dx = p.x - a.x
    const dy = p.y - a.y
    return {
      x: Number((dx * Math.cos(t) - dy * Math.sin(t)).toFixed(4)),
      y: Number((dx * Math.sin(t) + dy * Math.cos(t)).toFixed(4)),
    }
  })
}

/** Schematic net-label text for a hand-routed trace, from its name. */
const schLabel = (name: string) => {
  if (name.startsWith("PD_VBUS")) return "PWR_VBUS"
  if (name === "VFUSED" || name === "VSYS_FEED") return "VFUSED"
  if (name === "VSYS_TAB") return "VSYS"
  if (name.startsWith("GND_")) return "GND"
  if (name.startsWith("VM_")) return "VMOTOR"
  const m = name.match(/^(MOTOR_[AB]_(?:PLUS|MINUS)|ISEN_[AB]|VREF_[AB])/)
  if (m) return m[1]!.replace("MOTOR_", "")
  if (name === "DRV_CP1" || name === "DRV_CP2") return name.slice(4)
  return "VCP" // DRV_VCP, VCP_BLEED*
}

const Route = ({
  name,
  from,
  to,
  w,
  pts,
}: {
  name: string
  from: string
  to: string
  w: number
  pts?: Pt[]
}) =>
  pts ? (
    <trace name={name} from={from} to={to} thickness={`${w}mm`} pcbPath={path(from, pts)} schDisplayLabel={schLabel(name)} />
  ) : (
    <trace name={name} from={from} to={to} thickness={`${w}mm`} pcbStraightLine schDisplayLabel={schLabel(name)} />
  )

export const PowerRoutes = () => (
  <>
    {Object.entries(vias).map(([name, [x, y, hole, pad, connectsTo]]) => (
      <Fragment key={name}>
      <via
        name={name}
        pcbX={x}
        pcbY={y}
        holeDiameter={`${hole}mm`}
        outerDiameter={`${pad}mm`}
        fromLayer="top"
        toLayer="bottom"
        connectsTo={connectsTo}
      />
      </Fragment>
    ))}
    {driverThermalVias.map(([x, y], i) => (
      <Fragment key={`thermal${i}`}>
      <via
        name={`V_DRV_EP${i + 1}`}
        pcbX={x}
        pcbY={y}
        holeDiameter="0.3mm"
        outerDiameter="0.6mm"
        fromLayer="top"
        toLayer="bottom"
        connectsTo=".DRIVER > .GND3"
      />
      </Fragment>
    ))}

    {/* --- PWR USB-C VBUS -> fuse -> blocking diode --- */}
    <Route name="PD_VBUS_R" from=".J_MOTOR_USB > .VBUS1" to=".F_MOTOR_VBUS > .pin1" w={0.6}
      pts={[{ x: 9.4, y: 13.3 }, { x: 9.0, y: 12.6 }]} />
    <Route name="PD_VBUS_L" from=".J_MOTOR_USB > .VBUS2" to=".V_PD_L > .top" w={0.6}
      pts={[{ x: 4.6, y: 13.6 }]} />
    <Route name="PD_VBUS_JOIN" from=".V_PD_L > .bottom" to=".V_PD_R > .bottom" w={0.8}
      pts={[
        { x: 5.5165882, y: 12.8231767 },
        { x: 5.494947, y: 13.0576213 },
        { x: 5.550679, y: 13.2690646 },
        { x: 5.5560922, y: 13.2700817 },
        { x: 5.5977749, y: 13.3596649 },
        { x: 5.5996324, y: 13.3588718 },
        { x: 5.5999453, y: 13.3592984 },
        { x: 5.5982326, y: 13.3615218 },
        { x: 5.7749078, y: 13.622679 },
        { x: 5.9046994, y: 13.8690656 },
        { x: 7.2810744, y: 13.7908795 },
        { x: 7.333453, y: 13.4027449 },
        { x: 7.3504058, y: 13.2731013 },
        { x: 7.3625708, y: 13.1761226 },
        { x: 7.3666796, y: 13.1355603 },
        { x: 7.3678508, y: 13.114689 },
        { x: 7.3676085, y: 13.1024962 },
        { x: 7.3681178, y: 13.0878276 },
        { x: 7.413, y: 13.079 },
        { x: 7.52, y: 13.078 },
        { x: 8.159, y: 13.078 },
        { x: 8.26565, y: 13.0551461 },
      ]} />
    <Route name="PD_VBUS_R2" from=".V_PD_R > .top" to=".F_MOTOR_VBUS > .pin1" w={0.6}
      pts={[{ x: 9.4, y: 12.6 }]} />
    <Route name="VFUSED" from=".F_MOTOR_VBUS > .pin2" to=".D_MOTOR_BLOCK > .anode" w={1.0}
      pts={[{ x: 5.4, y: 8.6 }]} />
    <Route name="VSYS_FEED" from=".D_VM > .anode" to=".F_MOTOR_VBUS > .pin2" w={0.4}
      pts={[
        { x: 3.8, y: 10.813468 },
        { x: 4.005, y: 10.764 },
        { x: 4.2250984, y: 10.6844322 },
        { x: 4.4906096, y: 10.6049595 },
        { x: 4.7567255, y: 10.625942 },
        { x: 4.809981, y: 10.6463757 },
        { x: 4.853264, y: 10.6631593 },
        { x: 4.896, y: 10.675 },
        { x: 4.942, y: 10.675 },
        { x: 5, y: 10.675 },
        { x: 5.05995, y: 10.6684766 },
      ]} />

    {/* --- 3.3 V regulator: centre pin to tab, and its ground --- */}
    <Route name="VSYS_TAB" from=".U3 > .VIN" to=".U3 > .TAB" w={0.6} />
    <Route name="GND_U3" from=".U3 > .GND" to=".V_GND_U3 > .top" w={0.4} />

    {/* --- VMOTOR --- */}
    <Route name="VM_DIODE_BULK" from=".D_MOTOR_BLOCK > .cathode" to=".C_MOTOR_BULK > .pin1" w={1.0}
      pts={[{ x: 8.95, y: -0.6 }]} />
    <Route name="VM_TRUNK_VMB" from=".C_MOTOR_BULK > .pin1" to=".DRIVER > .VMB" w={0.5}
      pts={[{ x: 8.55, y: -1.4 }, { x: 8.55, y: -9.475 }]} />
    <Route name="VM_VMB_CAP" from=".DRIVER > .VMB" to=".C_VMB > .pin1" w={0.4}
      pts={[{ x: 8.6, y: -9.475 }]} />
    <Route name="VM_BUS_TOP_A" from=".C_MOTOR_BULK > .pin1" to=".V_VM_A > .top" w={0.8}
      pts={[{ x: 7.3, y: -1.0 }]} />
    <Route name="VM_BUS_TOP_B" from=".C_MOTOR_BULK > .pin1" to=".V_VM_B > .top" w={0.8}
      pts={[{ x: 6.4, y: -1.0 }]} />
    <Route name="VM_BUS_JOIN_AB" from=".V_VM_B > .bottom" to=".V_VM_A > .bottom" w={0.8} />
    {/* Bottom layer, under the driver's right-hand pin row, clear of the thermal vias. */}
    <Route name="VM_BUS" from=".V_VM_A > .bottom" to=".V_VM_C > .bottom" w={1.0}
      pts={[{ x: 6.6, y: -2.9 }, { x: 6.6, y: -15.2 }, { x: 7.15, y: -15.75 }]} />
    <Route name="VM_BUS_END_C" from=".V_VM_C > .top" to=".C_VM1 > .pin1" w={0.8}
      pts={[{ x: 10.3, y: -16.3 }]} />
    <Route name="VM_VMA" from=".DRIVER > .VMA" to=".C_VCP > .pin2" w={0.4}
      pts={[{ x: 9.6, y: -14.025 }]} />
    <Route name="VM_VCP_NODE" from=".C_VCP > .pin2" to=".V_VM_C > .top" w={0.5} />
    <Route name="VM_VMA_CAP" from=".C_VCP > .pin2" to=".C_VMA > .pin1" w={0.5} />
    <Route name="VM_RVCP" from=".C_VMA > .pin1" to=".R_VCP > .pin2" w={0.3} />
    <Route name="VM_TVS" from=".D_MOTOR_TVS > .pin1" to=".C_VM1 > .pin1" w={0.6}
      pts={[{ x: 9.3, y: -18.0 }, { x: 10.2, y: -17.3 }]} />
    <Route name="VM_CAPS" from=".C_VM1 > .pin1" to=".C_VM2 > .pin1" w={0.6} />

    {/* --- motor windings: B+ on top, the other three underneath --- */}
    <Route name="MOTOR_B_PLUS" from=".DRIVER > .BOUT1" to=".J1 > .pin3" w={0.5}
      pts={[{ x: 10.05, y: -10.125 }, { x: 10.05, y: -3.2 }]} />
    <Route name="MOTOR_B_MINUS_DRV" from=".DRIVER > .BOUT2" to=".V_BOUT2_DRV > .top" w={0.4} />
    <Route name="MOTOR_B_MINUS" from=".V_BOUT2_DRV > .bottom" to=".V_J1_4 > .bottom" w={0.5}
      pts={[{ x: 9.0, y: -11.05 }, { x: 9.6, y: -11.05 }, { x: 9.95, y: -10.7 }, { x: 9.95, y: -1.2 }]} />
    <Route name="MOTOR_B_MINUS_J1" from=".V_J1_4 > .top" to=".J1 > .pin4" w={0.5} />
    <Route name="MOTOR_A_MINUS_DRV" from=".DRIVER > .AOUT2" to=".V_AOUT2_DRV > .top" w={0.4} />
    <Route name="MOTOR_A_MINUS" from=".V_AOUT2_DRV > .bottom" to=".V_J1_2 > .bottom" w={0.5}
      pts={[{ x: 10.65, y: -12.075 }, { x: 10.65, y: -5.2 }]} />
    <Route name="MOTOR_A_MINUS_J1" from=".V_J1_2 > .top" to=".J1 > .pin2" w={0.5} />
    <Route name="MOTOR_A_PLUS_DRV" from=".DRIVER > .AOUT1" to=".V_AOUT1_DRV > .top" w={0.4} />
    <Route name="MOTOR_A_PLUS" from=".V_AOUT1_DRV > .bottom" to=".V_J1_1 > .bottom" w={0.5}
      pts={[{ x: 11.4, y: -13.375 }]} />
    <Route name="MOTOR_A_PLUS_J1" from=".V_J1_1 > .top" to=".J1 > .pin1" w={0.5} />

    {/* --- winding current to the regulation shunts (also read by ADC4/ADC5), top layer only --- */}
    <Route name="ISEN_B" from=".DRIVER > .ISENB" to=".R_ISEN_B > .pin1" w={0.4}
      pts={[{ x: 9.9, y: -10.775 }, { x: 10.7, y: -11.45 }]} />
    <Route name="ISEN_A_DRV" from=".DRIVER > .ISENA" to=".V_ISENA_MID > .top" w={0.4}
      pts={[{ x: 9.0, y: -12.725 }, { x: 9.275, y: -13.0 }]} />
    <Route name="ISEN_A" from=".V_ISENA_MID > .top" to=".R_ISEN_A > .pin1" w={0.8}
      pts={[{ x: 12.5, y: -10.1 }, { x: 16.2, y: -10.1 }, { x: 16.85, y: -10.85 }]} />

    {/* --- ground returns --- */}
    <Route name="GND_SHB1" from=".R_ISEN_B > .pin2" to=".V_GND_SHB1 > .top" w={0.6} />
    <Route name="GND_SHB2" from=".R_ISEN_B > .pin2" to=".V_GND_SHB2 > .top" w={0.6} />
    <Route name="GND_SHA1" from=".R_ISEN_A > .pin2" to=".V_GND_SHA1 > .top" w={0.6} />
    <Route name="GND_SHA2" from=".R_ISEN_A > .pin2" to=".V_GND_SHA2 > .top" w={0.6} />
    <Route name="GND_VMB" from=".C_VMB > .pin2" to=".V_GND_VMB > .top" w={0.4} />
    <Route name="GND_BULK1" from=".C_MOTOR_BULK > .pin2" to=".V_GND_BULK1 > .top" w={0.8} />
    <Route name="GND_BULK2" from=".C_MOTOR_BULK > .pin2" to=".V_GND_BULK2 > .top" w={0.8} />
    <Route name="GND_TVS" from=".D_MOTOR_TVS > .pin2" to=".V_GND_TVS > .top" w={0.8} />
    <Route name="GND_VM1" from=".C_VM1 > .pin2" to=".V_GND_VMBULK > .top" w={0.6}
      pts={[{ x: 10.5, y: -19.3 }, { x: 11.2, y: -20.0 }]} />
    <Route name="GND_VM2" from=".C_VM2 > .pin2" to=".V_GND_VMBULK > .top" w={0.6} />

    {/* --- current references: under the package above the exposed pad, then up to the filters --- */}
    <Route name="VREF_A" from=".DRIVER > .AVREF" to=".R_VREF_A_G > .pin1" w={0.2}
      pts={[{ x: 4.4, y: -8.825 }]} />
    <Route name="VREF_A_C" from=".R_VREF_A_G > .pin1" to=".C_VREF_A > .pin1" w={0.2} />
    <Route name="VREF_A_S" from=".C_VREF_A > .pin1" to=".R_VREF_A_S > .pin1" w={0.2} />
    <Route name="VREF_B" from=".DRIVER > .BVREF" to=".R_VREF_B_G > .pin1" w={0.2}
      pts={[{ x: 5.6, y: -8.175 }]} />
    <Route name="VREF_B_C" from=".R_VREF_B_G > .pin1" to=".C_VREF_B > .pin1" w={0.2} />
    <Route name="VREF_B_S" from=".C_VREF_B > .pin1" to=".R_VREF_B_S > .pin1" w={0.2}
      pts={[
        { x: 6.1589286, y: -7.575 },
        { x: 6.3589286, y: -7.975 },
        { x: 7.8589286, y: -7.975 },
        { x: 8.0589286, y: -7.775 },
        { x: 8.0589286, y: -7.275 },
      ]} />

    {/* --- charge pump: each capacitor sits on its pins --- */}
    <Route name="DRV_CP1" from=".DRIVER > .CP1" to=".C_CP > .pin1" w={0.25}
      pts={[{ x: 8.1, y: -15.975 }]} />
    <Route name="DRV_CP2" from=".DRIVER > .CP2" to=".C_CP > .pin2" w={0.25} />
    <Route name="DRV_VCP" from=".DRIVER > .VCP" to=".C_VCP > .pin1" w={0.25} />
    <Route name="VCP_BLEED_A" from=".DRIVER > .VCP" to=".V_VCP_A > .top" w={0.25} />
    <Route name="VCP_BLEED" from=".V_VCP_A > .bottom" to=".V_VCP_B > .bottom" w={0.2}
      pts={[{ x: 10.6, y: -14.675 }, { x: 11.8, y: -15.9 }]} />
    <Route name="VCP_BLEED_B" from=".V_VCP_B > .top" to=".R_VCP > .pin1" w={0.25} />

    {/* Low-current taps on the same copper: left to the autorouter. */}
    <trace name="ISEN_A_TAP" schDisplayLabel="ISEN_A" from=".R_ADC_A > .pin1" to=".R_ISEN_A > .pin1" />
    <trace name="ISEN_B_TAP" schDisplayLabel="ISEN_B" from=".R_ADC_B > .pin1" to=".R_ISEN_B > .pin1" />
    <trace name="VBUS_ADC_FEED" schDisplayLabel="PWR_VBUS" from=".R_VBUS_TOP > .pin1" to=".F_MOTOR_VBUS > .pin1" />
  </>
)
