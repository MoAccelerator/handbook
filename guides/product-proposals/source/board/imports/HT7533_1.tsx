import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["GND"],
  pin2: ["VIN"],
  pin3: ["VOUT"],
  pin4: ["TAB"]
} as const

const pinAttributes = {
  pin1: {requiresGround: true},
  pin2: {requiresPower: true}
} as const

export const HT7533_1 = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C347186"
  ]
}}
      manufacturerPartNumber="HT7533-1"
      footprint={<footprint>
        <smtpad portHints={["pin2"]} pcbX="1.9007963mm" pcbY="0mm" width="1.5750032mm" height="0.6720078mm" shape="rect" />
<smtpad portHints={["pin4"]} pcbX="-0.895mm" pcbY="0mm" width="3.59mm" height="1.9mm" shape="rect" />
<smtpad portHints={["pin3"]} pcbX="1.9007963mm" pcbY="1.499997mm" width="1.5750032mm" height="0.6720078mm" shape="rect" />
<smtpad portHints={["pin1"]} pcbX="1.9007963mm" pcbY="-1.499997mm" width="1.5750032mm" height="0.6720078mm" shape="rect" />
<silkscreenpath route={[{"x":1.3257403000000068,"y":-2.3261827999999696},{"x":-1.326629300000036,"y":-2.3261827999999696},{"x":-1.326629300000036,"y":-1.1773662000000513}]} />
<silkscreenpath route={[{"x":1.3257403000000068,"y":2.3261828000000833},{"x":-1.326629300000036,"y":2.3261828000000833},{"x":-1.326629300000036,"y":1.1773661999999376}]} />
<silkscreentext text="{NAME}" pcbX="0.1459103mm" pcbY="3.317369mm" anchorAlignment="center" fontSize="1mm" />
<courtyardoutline outline={[{"x":-2.9383995000000596,"y":2.399855999999886},{"x":2.938399499999946,"y":2.399855999999886},{"x":2.938399499999946,"y":-2.4001354000000674},{"x":-2.9383995000000596,"y":-2.4001354000000674},{"x":-2.9383995000000596,"y":2.399855999999886}]} />
      </footprint>}
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C347186.obj?uuid=05afa5e389b841faab23fdee8db186aa",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C347186.step?uuid=05afa5e389b841faab23fdee8db186aa",
        pcbRotationOffset: 180,
        modelOriginPosition: { x: -0.09042560000003952, y: -0.00013969999997698324, z: 0 },
      }}
      {...props}
    />
  )
}