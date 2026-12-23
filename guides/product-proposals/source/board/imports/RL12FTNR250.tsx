import type { ResistorProps } from "@tscircuit/props"

export const RL12FTNR250 = (props: Omit<ResistorProps, "resistance">) => {
  const { name = "R1", ...restProps } = props

  return (
    <resistor
      name={name}
      resistance="250mohm"
      supplierPartNumbers={{
  "jlcpcb": [
    "C160921"
  ]
}}
      manufacturerPartNumber="RL12FTNR250"
      footprint="res_p2.9576mm_pw1.2075mm_ph1.701mm_cyw4.6651mm_cyh2.201mm"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C160921.obj?uuid=da5f078ee43c429f91838a456f48f0a8",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C160921.step?uuid=da5f078ee43c429f91838a456f48f0a8",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: 0, z: 0 },
      }}
      {...restProps}
    />
  )
}