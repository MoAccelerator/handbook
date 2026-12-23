import { assembly } from "tscircuit"

// The PCB midplane is Z=0. The tscircuit STL importer turns the print mesh
// roof-up with its four feet resting on the component face, Z=+0.8 mm.
export const seats = [
  { name: "MH1", x: -15.5, y: -15.5 },
  { name: "MH2", x: -15.5, y:  15.5 },
  { name: "MH3", x:  15.5, y: -15.5 },
  { name: "MH4", x:  15.5, y:  15.5 },
]
export const seatZ = 0.8 + 5.6
export const lift = { screws: 82, cover: 36 }
export function Hardware() {
  return <>
    <assembly.printedpart name="COVER" displayName="Variant 2" cadModel={{
      stlUrl: "./assets/cover.stl", positionOffset: { x: 0, y: 0, z: 11 }
    }}>
      {seats.map(({ name, x, y }) => (
        <assembly.referencesurface key={name} name={name} plane="xy"
          centerXOffset={x} centerYOffset={y} centerZOffset={seatZ} />
      ))}
    </assembly.printedpart>
    {/* 12 mm is only a drawing proxy. Select engagement on the actual motor. */}
    {seats.map(({ name }) => (
      <assembly.bolt modelUrl="./assets/m3-envelope.stl" key={name} name={`B_${name}`}
        displayName="M3, length pending" fastenedTo={`COVER.${name}`} />
    ))}
    <assembly.explosion.stage name="withdraw">
      <assembly.explosion.move targetRefs={seats.map(s => `B_${s.name}`)} offZ={lift.screws} />
    </assembly.explosion.stage>
    <assembly.explosion.stage name="uncover" prevStageRef="withdraw">
      <assembly.explosion.move targetRef="COVER" offZ={lift.cover} />
    </assembly.explosion.stage>
  </>
}
