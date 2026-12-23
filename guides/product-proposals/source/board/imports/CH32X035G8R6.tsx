import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["PC19", "SWCLK"],
  pin2: ["PC16", "UDM"],
  pin3: ["PC17", "UDP"],
  pin4: ["PC14", "CC1", "PA12"],
  pin5: ["PC15", "CC2", "PA13"],
  pin6: ["VDD"],
  pin7: ["GND"],
  pin8: ["PC3", "RST"],
  pin9: ["PA0"],
  pin10: ["PA1"],
  pin11: ["PA2"],
  pin12: ["PA3"],
  pin13: ["PA6"],
  pin14: ["PB0"],
  pin15: ["PA4"],
  pin16: ["PA5"],
  pin17: ["PA7"],
  pin18: ["PB3"],
  pin19: ["PB4"],
  pin20: ["PB1"],
  pin21: ["PB6"],
  pin22: ["PB7"],
  pin23: ["PB8"],
  pin24: ["PB9"],
  pin25: ["PB10"],
  pin26: ["PB11"],
  pin27: ["PB12"],
  pin28: ["PC18", "SWDIO"]
} as const

const pinAttributes = {
  pin6: {requiresPower: true},
  pin7: {requiresGround: true}
} as const

export const CH32X035G8R6 = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C49118551"
  ]
}}
      manufacturerPartNumber="CH32X035G8R6"
      footprint="dfn28_p0.635mm_w6.7799mm_pw0.3556mm_pl1.64mm_pin1location(leftside,bottom)"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C49118551.obj?uuid=a54de27f01bd43a4986fb4799d8d44bc",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C49118551.step?uuid=a54de27f01bd43a4986fb4799d8d44bc",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0.000012700000013410317, y: 0.000012700000013410317, z: -0.85 },
      }}
      {...props}
    />
  )
}