import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["RED"],
  pin2: ["_POS"],
  pin3: ["BLUE"],
  pin4: ["GREEN"]
} as const

export const NH_B1515RGBA_GF = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={{
        pin2: { requiresPower: true, requiresGround: false },
        pin1: { isPassive: true, requiresGround: false },
        pin3: { isPassive: true, requiresGround: false },
        pin4: { isPassive: true, requiresGround: false },
      }}
      symbol={
        <symbol>
          <schematicpath svgPath="M -0.66 0.4 L -0.58 0.36 L -0.62 0.32 Z" strokeColor="#880000" />
          <schematicpath svgPath="M -0.58 0.48 L -0.5 0.44 L -0.54 0.4 Z" strokeColor="#880000" />
          <schematicpath points={[{"x":-0.52,"y":0.26},{"x":-0.6,"y":0.34}]} strokeColor="#880000" />
          <schematicpath points={[{"x":-0.44,"y":0.34},{"x":-0.52,"y":0.42}]} strokeColor="#880000" />
          <schematicpath points={[{"x":-0.5,"y":0.2},{"x":-0.6,"y":0.2}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.2,"y":-0.2},{"x":-0.6,"y":-0.2}]} strokeColor="#880000" />
          <schematicpath points={[{"x":-0.5,"y":0.34},{"x":-0.5,"y":0.06}]} strokeColor="#880000" />
          <schematicpath svgPath="M -0.3 0.34 L -0.5 0.2 L -0.3 0.06 Z" strokeColor="#880000" />
          <port name="pin1" pinNumber={1} aliases={["RED"]} direction="right" schX={0.8} schY={-0.2} schStemLength={0.2} />
          <schematicpath svgPath="M 0.3 -0.06 L 0.5 -0.2 L 0.3 -0.34 Z" strokeColor="#880000" />
          <schematicpath points={[{"x":0.5,"y":-0.06},{"x":0.5,"y":-0.34}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.2,"y":-0.2},{"x":0.3,"y":-0.2}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.5,"y":-0.2},{"x":0.6,"y":-0.2}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.44,"y":-0.06},{"x":0.52,"y":0.02}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.52,"y":-0.14},{"x":0.6,"y":-0.06}]} strokeColor="#880000" />
          <schematicpath svgPath="M 0.58 0.08 L 0.5 0.04 L 0.54 0 Z" strokeColor="#880000" />
          <schematicpath svgPath="M 0.66 0 L 0.58 -0.04 L 0.62 -0.08 Z" strokeColor="#880000" />
          <schematicpath svgPath="M 0.66 0.4 L 0.58 0.36 L 0.62 0.32 Z" strokeColor="#880000" />
          <schematicpath svgPath="M 0.58 0.48 L 0.5 0.44 L 0.54 0.4 Z" strokeColor="#880000" />
          <schematicpath points={[{"x":0.52,"y":0.26},{"x":0.6,"y":0.34}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.44,"y":0.34},{"x":0.52,"y":0.42}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.5,"y":0.2},{"x":0.6,"y":0.2}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.2,"y":0.2},{"x":0.3,"y":0.2}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.5,"y":0.34},{"x":0.5,"y":0.06}]} strokeColor="#880000" />
          <schematicpath svgPath="M 0.3 0.34 L 0.5 0.2 L 0.3 0.06 Z" strokeColor="#880000" />
          <schematicpath points={[{"x":0.02,"y":-0.2},{"x":0.02,"y":0.2},{"x":0.2,"y":0.2}]} strokeColor="#880000" />
          <schematicpath points={[{"x":-0.02,"y":-0.2},{"x":-0.02,"y":0.2},{"x":-0.3,"y":0.2}]} strokeColor="#880000" />
          <port name="pin2" pinNumber={2} aliases={["_POS"]} direction="left" schX={-0.8} schY={-0.2} schStemLength={0.2} />
          <port name="pin3" pinNumber={3} aliases={["BLUE"]} direction="left" schX={-0.8} schY={0.2} schStemLength={0.2} />
          <port name="pin4" pinNumber={4} aliases={["GREEN"]} direction="right" schX={0.8} schY={0.2} schStemLength={0.2} />
          <schematictext schX={-0.001} schY={0.68} text="{NAME}" fontSize={0.2} anchor="bottom_center" />
        </symbol>
      }
      supplierPartNumbers={{
  "jlcpcb": [
    "C52212029"
  ]
}}
      manufacturerPartNumber="NH-B1515RGBA-GF"
      footprint={<footprint>
        <smtpad portHints={["pin1"]} pcbX="0.8001mm" pcbY="-0.399923mm" width="0.7999984mm" height="0.3999992mm" shape="rect" />
<smtpad portHints={["pin4"]} pcbX="0.8001mm" pcbY="0.399923mm" width="0.7999984mm" height="0.3999992mm" shape="rect" />
<smtpad portHints={["pin3"]} pcbX="-0.8001mm" pcbY="0.399923mm" width="0.7999984mm" height="0.3999992mm" shape="rect" />
<smtpad portHints={["pin2"]} pcbX="-0.8001mm" pcbY="-0.399923mm" width="0.7999984mm" height="0.3999992mm" shape="rect" />
<silkscreenpath route={[{"x":-0.7620254000000841,"y":-0.8025638000000299},{"x":0.7619745999999168,"y":-0.8025638000000299}]} />
<silkscreenpath route={[{"x":0.7621016000000509,"y":0.8026653999997961},{"x":-0.76189839999995,"y":0.8026653999997961}]} />
<silkscreentext text="+" pcbX="-1.7399mm" pcbY="-1.187069mm" anchorAlignment="bottom_left" fontSize="0.8001mm" />
<silkscreentext text="{NAME}" pcbX="-0.277114mm" pcbY="1.794385mm" anchorAlignment="center" fontSize="1mm" />
<fabricationnotepath route={[{"x":0.438861199999792,"y":0.3458971999998539},{"x":1.073861199999783,"y":0.3458971999998539},{"x":1.073861199999783,"y":0.4728971999999203},{"x":0.438861199999792,"y":0.4728971999999203},{"x":0.438861199999792,"y":0.3458971999998539}]} strokeWidth="0mm" isFilled hasStroke={false} />
<fabricationnotepath route={[{"x":0.438861199999792,"y":-0.45402500000011514},{"x":1.073861199999783,"y":-0.45402500000011514},{"x":1.073861199999783,"y":-0.32702500000016244},{"x":0.438861199999792,"y":-0.32702500000016244},{"x":0.438861199999792,"y":-0.45402500000011514}]} strokeWidth="0mm" isFilled hasStroke={false} />
<fabricationnotepath route={[{"x":-1.015923799999996,"y":0.3560571999998956},{"x":-0.38092380000000503,"y":0.3560571999998956},{"x":-0.38092380000000503,"y":0.4830571999998483},{"x":-1.015923799999996,"y":0.4830571999998483},{"x":-1.015923799999996,"y":0.3560571999998956}]} strokeWidth="0mm" isFilled hasStroke={false} />
<fabricationnotepath route={[{"x":-1.015949199999909,"y":-0.446506600000248},{"x":-1.015949199999909,"y":-0.3195066000001816},{"x":-0.76194919999989,"y":-0.3195066000001816},{"x":-0.76194919999989,"y":-0.06550660000016251},{"x":-0.6349491999999373,"y":-0.06550660000016251},{"x":-0.6349491999999373,"y":-0.3195066000001816},{"x":-0.38094919999991816,"y":-0.3195066000001816},{"x":-0.38094919999991816,"y":-0.446506600000248},{"x":-0.6349491999999373,"y":-0.446506600000248},{"x":-0.6349491999999373,"y":-0.7005066000001534},{"x":-0.76194919999989,"y":-0.7005066000001534},{"x":-0.76194919999989,"y":-0.446506600000248},{"x":-1.015949199999909,"y":-0.446506600000248}]} strokeWidth="0mm" isFilled hasStroke={false} />
<fabricationnotepath route={[{"x":0.5081269999999449,"y":-0.8889492000001837},{"x":0.762126999999964,"y":-0.6349492000001646},{"x":0.762126999999964,"y":-0.8889492000001837},{"x":0.5081269999999449,"y":-0.8889492000001837}]} strokeWidth="0mm" isFilled hasStroke={false} />
<courtyardoutline outline={[{"x":-1.4500991999999542,"y":1.0000365999999303},{"x":1.4500991999998405,"y":1.0000365999999303},{"x":1.4500991999998405,"y":-0.9999604000001909},{"x":-1.4500991999999542,"y":-0.9999604000001909},{"x":-1.4500991999999542,"y":1.0000365999999303}]} />
      </footprint>}
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C52212029.obj?uuid=5a890419e9624fa093ef4d1a9cfb6526",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C52212029.step?uuid=5a890419e9624fa093ef4d1a9cfb6526",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: -0.00012700000002041634, y: -0.000038099999869700696, z: -0.62 },
      }}
      {...props}
    />
  )
}