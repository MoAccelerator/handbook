import type { CapacitorProps } from "@tscircuit/props"

export const VT1V101M_CRE54 = (props: Omit<CapacitorProps, "capacitance">) => {
  const { name = "C1", ...restProps } = props

  return (
    <capacitor
      name={name}
      capacitance="100uF"
      polarized
      supplierPartNumbers={{
  "jlcpcb": [
    "C19271225"
  ]
}}
      manufacturerPartNumber="VT1V101M-CRE54"
      // JLCPCB's land pattern for this part (CAP-SMD_BD6.3-L6.6-W6.6-LS7.2):
      // pin1 is the positive terminal, on the side with the chamfered corners.
      footprint={
        <footprint>
          <smtpad portHints={["pin1"]} shape="rect" pcbX="-2.6699mm" pcbY="0mm" width="3.5mm" height="1.2mm" />
          <smtpad portHints={["pin2"]} shape="rect" pcbX="2.6699mm" pcbY="0mm" width="3.5mm" height="1.2mm" />
          {/* outline of the 6.6 mm base, open where the pads leave it */}
          <silkscreenpath route={[
            { x: 3.37, y: 0.95 }, { x: 3.37, y: 3.37 }, { x: -1.98, y: 3.37 }, { x: -3.37, y: 1.98 }, { x: -3.37, y: 0.95 },
          ]} />
          <silkscreenpath route={[
            { x: 3.37, y: -0.95 }, { x: 3.37, y: -3.37 }, { x: -1.98, y: -3.37 }, { x: -3.37, y: -1.98 }, { x: -3.37, y: -0.95 },
          ]} />
          {/* polarity mark beside the positive pad */}
          <silkscreenpath route={[{ x: -4.5, y: 1.6 }, { x: -3.8, y: 1.6 }]} />
          <silkscreenpath route={[{ x: -4.15, y: 1.25 }, { x: -4.15, y: 1.95 }]} />
          {/* base and pad span, plus 0.25 mm */}
          <courtyardrect pcbX={0} pcbY={0} width="9.34mm" height="7.1mm" />
        </footprint>
      }
      
      {...restProps}
    />
  )
}