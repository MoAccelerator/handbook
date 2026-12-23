import { systemblock } from "tscircuit"

// Each endpoint names an actual population on the released board.
// These are functional paths. The electrical nets live in board/.
export function System() {
  return (
    <systemblock.page name="drive" displayName="Power and motion control" direction="down">
      <systemblock.component name="data" displayName="DATA" description="Host USB" pcbComponentName="J_USB" />
      <systemblock.component name="power" displayName="PWR" description="USB-C PD" pcbComponentName="J_MOTOR_USB" />
      <systemblock.component name="logic" displayName="Logic supply" description="Diode OR + LDO" pcbComponentNames={["D_VBUS", "D_VM", "U3"]} />
      <systemblock.component name="fuse" displayName="Input fuse" description="3 A" pcbComponentName="F_MOTOR_VBUS" />
      <systemblock.component name="rail" displayName="Motor rail" description="SS34, TVS, 100 µF" pcbComponentNames={["D_MOTOR_BLOCK","D_MOTOR_TVS","C_MOTOR_BULK"]} />
      <systemblock.component name="mcu" displayName="CH32X035" description="USB, PD, phases" pcbComponentName="U1" />
      <systemblock.component name="bridge" displayName="SS8812T" description="Dual H-bridge" pcbComponentName="DRIVER" />
      <systemblock.component name="motor" displayName="J1" description="Bipolar motor" pcbComponentName="J1" />
      <systemblock.connection from="data" to="logic" label="5 V" kind="power" />
      <systemblock.connection from="power" to="fuse" label="VBUS" kind="power" />
      <systemblock.connection from="fuse" to="logic" label="Fused input" kind="power" />
      <systemblock.connection from="fuse" to="rail" label="Fused input" kind="power" />
      <systemblock.connection from="logic" to="mcu" label="3.3 V" kind="power" />
      <systemblock.connection from="rail" to="bridge" label="VMOTOR" kind="power" />
      <systemblock.connection from="data" to="mcu" label="USB FS" direction="both" />
      <systemblock.connection from="power" to="mcu" label="CC1 / CC2" direction="both" />
      <systemblock.connection from="mcu" to="bridge" label="Drive / fault" direction="both" />
      <systemblock.connection from="bridge" to="motor" label="A±, B±" kind="power" />
    </systemblock.page>
  )
}
