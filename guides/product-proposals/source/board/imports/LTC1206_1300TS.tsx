import type { FuseProps } from "@tscircuit/props"

export const LTC1206_1300TS = (props: Omit<FuseProps, "currentRating">) => {
  return (
    <fuse
      currentRating="3A"
      voltageRating="72V"
      supplierPartNumbers={{
  "jlcpcb": [
    "C52988551"
  ]
}}
      manufacturerPartNumber="LTC1206-1300TS"
      footprint="smdpads2_p2.89mm_pw1.1901mm_ph1.728mm_cyw4.5801mm_cyh2.228mm"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C52988551.obj?uuid=7dbd95a5ee9a45949b72cb8147e267ff",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C52988551.step?uuid=7dbd95a5ee9a45949b72cb8147e267ff",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: -0.000012699999999199463, z: 0 },
      }}
      {...props}
    />
  )
}