import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["CP1"],
  pin2: ["CP2"],
  pin3: ["VCP"],
  pin4: ["VMA"],
  pin5: ["AOUT1"],
  pin6: ["ISENA"],
  pin7: ["AOUT2"],
  pin8: ["BOUT2"],
  pin9: ["ISENB"],
  pin10: ["BOUT1"],
  pin11: ["VMB"],
  pin12: ["AVREF"],
  pin13: ["BVREF"],
  pin14: ["GND2"],
  pin15: ["V3P3OUT"],
  pin16: ["nRESET"],
  pin17: ["nSLEEP"],
  pin18: ["nFAULT"],
  pin19: ["DECAY"],
  pin20: ["APHASE"],
  pin21: ["AENBL"],
  pin22: ["BENBL"],
  pin23: ["BPHASE"],
  pin24: ["AI0"],
  pin25: ["AI1"],
  pin26: ["BI0"],
  pin27: ["BI1"],
  pin28: ["GND1"],
  pin29: ["GND3"]
} as const

const pinAttributes = {
  pin4: {requiresPower: true},
  pin11: {requiresPower: true},
  pin14: {requiresGround: true},
  pin28: {requiresGround: true},
  pin29: {requiresGround: true}
} as const

const footprinterPinLabels = {
  ...pinLabels,
  "pin29": [...pinLabels["pin29"], "thermalpad"],
} as const

export const SS8812T_ET_TP = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={footprinterPinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C3010797"
  ]
}}
      manufacturerPartNumber="SS8812T-ET-TP"
      footprint="tssop28_p0.65mm_w4.3mm_pw0.35mm_pl1.4mm_rounded0mm_thermalpad2.74mmx4.75mm_pin1location(leftside,bottom)"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C3010797.obj?uuid=af25b6780a044325bc2abd4a8ec30016",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C3010797.step?uuid=af25b6780a044325bc2abd4a8ec30016",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: -0.000012699999956566899, y: 0, z: -0.6 },
      }}
      {...props}
    />
  )
}