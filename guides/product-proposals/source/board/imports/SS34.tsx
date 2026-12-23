import type { DiodeProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["cathode","neg"],
  pin2: ["anode","pos"]
} as const

export const SS34 = (props: DiodeProps) => {
  const { name = "D1", ...restProps } = props

  return (
    <diode
      name={name}
      pinLabels={pinLabels}
      supplierPartNumbers={{
  "jlcpcb": [
    "C2891718"
  ]
}}
      manufacturerPartNumber="SS34"
      footprint="diode_p4mm_pw2mm_ph1.8mm_rounded0_cyw6.5mm_cyh3.15mm_cathodepin1"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C2891718.obj?uuid=d652dbeccf6944a9852caf35a39cb722",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C2891718.step?uuid=d652dbeccf6944a9852caf35a39cb722",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0.00010160000010728254, y: 0, z: -1.15 },
      }}
      {...restProps}
    />
  )
}