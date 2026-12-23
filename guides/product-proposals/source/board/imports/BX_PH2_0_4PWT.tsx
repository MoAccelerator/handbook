import type { ConnectorProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["pin1"],
  pin2: ["pin2"],
  pin3: ["pin3"],
  pin4: ["pin4"],
  pin5: ["pin5"],
  pin6: ["pin6"]
} as const

export const BX_PH2_0_4PWT = (props: ConnectorProps) => {
  return (
    <connector
      pinLabels={pinLabels}
      supplierPartNumbers={{
  "jlcpcb": [
    "C18077892"
  ]
}}
      manufacturerPartNumber="BX-PH2.0-4PWT"
      footprint={<footprint insertionDirection="from_y_neg">
        <smtpad portHints={["pin1"]} pcbX="-2.999994mm" pcbY="2.775077mm" width="0.999998mm" height="3.499993mm" shape="rect" />
<smtpad portHints={["pin2"]} pcbX="-0.999998mm" pcbY="2.775077mm" width="0.999998mm" height="3.499993mm" shape="rect" />
<smtpad portHints={["pin3"]} pcbX="0.999998mm" pcbY="2.775077mm" width="0.999998mm" height="3.499993mm" shape="rect" />
<smtpad portHints={["pin4"]} pcbX="2.999994mm" pcbY="2.775077mm" width="0.999998mm" height="3.499993mm" shape="rect" />
<smtpad portHints={["pin6"]} pcbX="-5.350002mm" pcbY="-2.774823mm" width="1.499997mm" height="3.499993mm" shape="rect" />
<smtpad portHints={["pin5"]} pcbX="5.350002mm" pcbY="-2.775077mm" width="1.499997mm" height="3.499993mm" shape="rect" />
<silkscreenpath route={[{"x":3.7311330000001135,"y":1.8899885999999242},{"x":4.999990000000025,"y":1.8899885999999242},{"x":4.999990000000025,"y":3.3499805999999808},{"x":6.009995600000025,"y":3.3499805999999808},{"x":6.009995600000025,"y":-0.7938261999998986}]} />
<silkscreenpath route={[{"x":1.731137000000217,"y":1.8899885999999242},{"x":2.2688550000000305,"y":1.8899885999999242}]} />
<silkscreenpath route={[{"x":-0.2688590000000204,"y":1.8899885999999242},{"x":0.2688590000001341,"y":1.8899885999999242}]} />
<silkscreenpath route={[{"x":-2.268854999999803,"y":1.8899885999999242},{"x":-1.731136999999876,"y":1.8899885999999242}]} />
<silkscreenpath route={[{"x":-6.009995599999911,"y":-0.7935467999999446},{"x":-6.009995599999911,"y":3.339998400000013},{"x":-4.999989999999912,"y":3.339998400000013},{"x":-4.999989999999912,"y":1.8899885999999242},{"x":-3.731132999999886,"y":1.8899885999999242}]} />
<silkscreenpath route={[{"x":-4.3688761999999315,"y":-4.2399711999999},{"x":4.299991400000067,"y":-4.2399711999999}]} />
<silkscreentext text="{NAME}" pcbX="-0.00381mm" pcbY="5.521327mm" anchorAlignment="center" fontSize="1mm" />
<fabricationnotepath route={[{"x":-3.761993999999845,"y":2.7752040000000306},{"x":-3.761993999999845,"y":2.7752040000000306},{"x":-4.523993999999902,"y":3.4102040000000216},{"x":-4.523993999999902,"y":2.2672039999999924},{"x":-3.761993999999845,"y":2.7752040000000306}]} strokeWidth="0mm" isFilled hasStroke={false} />
<courtyardoutline outline={[{"x":-6.350000499999965,"y":4.775073499999962},{"x":6.350000499999965,"y":4.775073499999962},{"x":6.350000499999965,"y":-4.7750734999998485},{"x":-6.350000499999965,"y":-4.7750734999998485},{"x":-6.350000499999965,"y":4.775073499999962}]} />
      </footprint>}
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C18077892.obj?uuid=3cbe0120ee8544ed9390b33b7704b9eb",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C18077892.step?uuid=3cbe0120ee8544ed9390b33b7704b9eb",
        pcbRotationOffset: 180,
        modelOriginPosition: { x: -0.0050126999998427735, y: -0.44988189999988215, z: -0.12 },
      }}
      {...props}
    />
  )
}