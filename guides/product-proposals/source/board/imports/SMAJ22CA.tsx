import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["pin1"],
  pin2: ["pin2"]
} as const

export const SMAJ22CA = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={{ pin1: { isPassive: true, requiresPower: false, requiresGround: false }, pin2: { isPassive: true, requiresPower: false, requiresGround: false } }}
      symbol={
        <symbol>
          <port name="pin2" pinNumber={2} aliases={["2"]} direction="right" schX={0.4} schY={0} schStemLength={0.2} />
          <port name="pin1" pinNumber={1} aliases={["1"]} direction="left" schX={-0.4} schY={0} schStemLength={0.2} />
          <schematicpath points={[{"x":-0.2,"y":0.1},{"x":0,"y":0},{"x":-0.2,"y":-0.1},{"x":-0.2,"y":0.1}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.2,"y":0.1},{"x":0,"y":0},{"x":0.2,"y":-0.1},{"x":0.2,"y":0.1}]} strokeColor="#880000" />
          <schematicpath points={[{"x":-0.04,"y":0.12},{"x":-0.04,"y":0.12},{"x":0,"y":0.12},{"x":0,"y":-0.12},{"x":0.04,"y":-0.12},{"x":0.04,"y":-0.12}]} strokeColor="#880000" />
          <schematictext schX={0} schY={0.32} text="{NAME}" fontSize={0.2} anchor="bottom_center" />
        </symbol>
      }
      supplierPartNumbers={{
  "jlcpcb": [
    "C2842387"
  ]
}}
      manufacturerPartNumber="SMAJ22CA"
      footprint="smdpads2_p4.3998mm_pw2mm_ph2mm_cyw6.8998mm_cyh3.1mm"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C2842387.obj?uuid=905303c75a354c15917fc622eb248f94",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C2842387.step?uuid=905303c75a354c15917fc622eb248f94",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: 0, z: -1.125 },
      }}
      {...props}
    />
  )
}