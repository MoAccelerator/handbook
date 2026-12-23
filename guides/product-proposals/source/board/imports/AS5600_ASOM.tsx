import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["VDD5V"],
  pin2: ["VDD3V3"],
  pin3: ["OUT"],
  pin4: ["GND"],
  pin5: ["PGO"],
  pin6: ["SDA"],
  pin7: ["SCL"],
  pin8: ["DIR"]
} as const

const pinAttributes = {
  pin4: {requiresGround: true, mustBeConnected: true},
  pin1: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true},
  pin2: {requiresPower: true, shouldHaveDecouplingCapacitor: true},
  pin3: {isOutput: true},
  pin8: {isInput: true},
  pin7: {isInput: true, capabilities: ["i2c_scl"]},
  pin6: {isInput: true, isOutput: true, isBidirectional: true, capabilities: ["i2c_sda"], canUseOpenDrain: true},
  pin5: {isInput: true, canUseInternalPullup: true}
} satisfies NonNullable<ChipProps["pinAttributes"]>

export const AS5600_ASOM = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C79815"
  ]
}}
      manufacturerPartNumber="AS5600-ASOM"
      footprint="soic8_pillpads_w7.36mm_pw0.57mm_pl1.95mm_pin1location(leftside,bottom)"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C79815.obj?uuid=7abc64c95a1a4a04a4ef38f9097c870b",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C79815.step?uuid=7abc64c95a1a4a04a4ef38f9097c870b",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0.000012700000070253736, y: 0, z: 0 },
      }}
      {...props}
    />
  )
}