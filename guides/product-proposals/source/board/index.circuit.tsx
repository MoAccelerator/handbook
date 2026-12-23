import { fanoutTracePath } from "@tscircuit/props"
import signalRoutes from "./lib/signal-routes.json"
import { Fragment } from "react"
import nema17Outline from "./lib/nema17-outline.json"
import { P } from "./lib/placement"
import { tscircuitBottomLogo } from "./assets/tscircuit-logo-bottom"
import { CH32X035G8R6 } from "./imports/CH32X035G8R6"
import { TS_1187A_B_A_B } from "./imports/TS_1187A_B_A_B"
import { TYPE_C_16PIN_2MD_073_ } from "./imports/TYPE_C_16PIN_2MD_073_"
import { A_1N4148W } from "./imports/A_1N4148W"
import { HT7533_1 } from "./imports/HT7533_1"
import { LTC1206_1300TS } from "./imports/LTC1206_1300TS"
import { SS34 } from "./imports/SS34"
import { SMAJ22CA } from "./imports/SMAJ22CA"
import { VT1V101M_CRE54 } from "./imports/VT1V101M_CRE54"
import { SS8812T_ET_TP } from "./imports/SS8812T_ET_TP"
import { RL12FTNR250 } from "./imports/RL12FTNR250"
import { BX_PH2_0_4PWT } from "./imports/BX_PH2_0_4PWT"
import { FUET_1230 } from "./imports/FUET_1230"
import { NH_B1515RGBA_GF } from "./imports/NH_B1515RGBA_GF"
import { AS5600_ASOM } from "./imports/AS5600_ASOM"
import { PowerRoutes } from "./lib/power-routes"

/**
 * NEMA 17 motor controller, minimum-cost build.
 *
 * Same outline, mounting holes, connector positions and J1 pinout as
 * imrishabh18/rp2040-motor-controller v1.0.58, but a different MCU, so it
 * needs its own firmware:
 *
 *   CH32X035G8R6  replaces the RP2040, QSPI flash, crystal and CH224K. It is
 *                 the USB 2.0 FS device on the DATA port and the USB-PD sink
 *                 on the PWR port (3.3 V supply: set USB_PHY_V33 and
 *                 USBPD_PHY_V33).
 *   SS8812T       replaces the DRV8825. Same power-side pinout, but a
 *                 PHASE/ENBL bridge driver with no indexer: the MCU sequences
 *                 the phases and sets each winding's current.
 *
 * Motor-current copper, the charge pump and the current references are
 * hand-routed in lib/power-routes.tsx; the autorouter does the rest.
 */

// JLCPCB part numbers for the generic passives.
const JLC = {
  r330: "C25104",
  r1k: "C11702",
  r5k1: "C25905",
  r10k: "C25744",
  r100k: "C25741",
  r1M: "C26083",
  c10n50V: "C15195",
  c100n: "C1525",
  c100n50V: "C960916",
  c1u: "C52923",
  c1u50V: "C7472958",
  c10u: "C33546003",
  ntc10k: "C95939",
} as const

/**
 * Schematic positions for the two sheets where automatic layout crowds the
 * parts, relative to their block: [x, y, orientation]. Everything else is
 * laid out automatically.
 */
const schematicPlacement: Record<string, [number, number, ("vertical" | "horizontal" | "neg_top")?]> = {
  // Driver sheet
  DRIVER: [0, 0],
  J1: [-6.2, 0.2],
  C_CP: [-4.8, 3.6, "vertical"],
  R_VCP: [-3.2, 3.6, "vertical"],
  C_VCP: [-1.9, 3.6, "vertical"],
  R_ISEN_A: [-6.4, -3.4, "vertical"],
  R_ISEN_B: [-5.0, -3.4, "vertical"],
  C_DRV_3V3: [-3.4, -3.4, "vertical"],
  C_VMA: [2.2, -3.4, "vertical"],
  C_VMB: [3.4, -3.4, "vertical"],
  C_VM1: [4.6, -3.4, "vertical"],
  C_VM2: [5.8, -3.4, "vertical"],
  R_VREF_A_S: [5.4, 2.9, "neg_top"],
  R_VREF_A_G: [5.4, 1.1, "vertical"],
  C_VREF_A: [6.7, 1.1, "vertical"],
  R_VREF_B_S: [8.4, 2.9, "neg_top"],
  R_VREF_B_G: [8.4, 1.1, "vertical"],
  C_VREF_B: [9.7, 1.1, "vertical"],
  // Sensing sheet
  R_VBUS_TOP: [-6, 1.2, "vertical"],
  R_VBUS_BOT: [-6, -1.2, "vertical"],
  C_VBUS_SENSE: [-4.7, -1.2, "vertical"],
  R_NTC_PU: [-2.5, 1.2, "vertical"],
  RT1: [-2.5, -1.2, "vertical"],
  C_NTC: [-1.2, -1.2, "vertical"],
  R_ADC_A: [1.5, 1.4, "horizontal"],
  C_ADC_A: [2.9, 0.4, "vertical"],
  R_ADC_B: [1.5, -1.4, "horizontal"],
  C_ADC_B: [2.9, -2.4, "vertical"],
}

const S = (name: string, withOrientation = true) => {
  const p = schematicPlacement[name]
  if (!p) return {}
  return { schX: p[0], schY: p[1], ...(withOrientation && p[2] ? { schOrientation: p[2] } : {}) }
}

/** `a`/`b` are the nets on pin1/pin2. Leave one out when that pin is hand-routed in lib/power-routes. */
type TwoPin = { name: string; a?: string; b?: string; doNotPlace?: boolean }

// JLCPCB's own 0402 land patterns (their library footprints for these parts).
const R0402 = "res_p0.8656mm_pw0.5657mm_ph0.54mm_cyw1.9313mm_cyh1.04mm"
const C0402 = "cap_p0.8402mm_pw0.5mm_ph0.54mm_cyw1.8402mm_cyh1.04mm"

const pins = (a?: string, b?: string) => ({ ...(a ? { pin1: a } : {}), ...(b ? { pin2: b } : {}) })

const R = ({ name, a, b, value, jlc, ...rest }: TwoPin & { value: string; jlc?: string }) => (
  <resistor
    name={name}
    resistance={value}
    footprint={R0402}
    supplierPartNumbers={jlc ? { jlcpcb: [jlc] } : undefined}
    connections={pins(a, b)}
    {...P(name)}
    {...S(name)}
    {...rest}
  />
)

const C = ({
  name,
  a,
  b,
  value,
  jlc,
  footprint = C0402,
  ...rest
}: TwoPin & {
  value: string
  jlc?: string
  footprint?: string
  maxVoltageRating?: string
  maxDecouplingTraceLength?: number
}) => (
  <capacitor
    name={name}
    capacitance={value}
    footprint={footprint}
    supplierPartNumbers={jlc ? { jlcpcb: [jlc] } : undefined}
    connections={pins(a, b)}
    {...P(name)}
    {...S(name)}
    {...rest}
  />
)

const GND = "net.GND"
const V3V3 = "net.V3V3"

/**
 * CH32X035G8R6 (QSOP28), running from its internal 48 MHz oscillator.
 * Every I/O pin is used; PC3 is left as the reset input.
 */
const Controller = () => (
  <>
    <CH32X035G8R6
      name="U1"
      {...P("U1")}
      connections={{
        VDD: V3V3,
        GND,
        // SWD, shared with the optional encoder's I2C (I2C remap 3: SCL = PC19, SDA = PC18)
        PC19: "net.SWCLK_SCL",
        PC18: "net.SWDIO_SDA",
        // DATA port. PC17 high at power-up enters the factory USB bootloader.
        PC16: "net.USB_DM",
        PC17: "net.USB_DP",
        // PWR port USB-PD (pins 4/5 are also bonded to PA12/PA13: leave those as inputs)
        PC14: "net.PD_CC1",
        PC15: "net.PD_CC2",
        PC3: "net.RST",
        // RGB status LED, active low, TIM2 CH1-3
        PA0: "net.LED_R",
        PA1: "net.LED_G",
        PA2: "net.LED_B",
        // Piezo buzzer, TIM3 CH2
        PA7: "net.BUZZ",
        // Stepper driver
        PA3: "net.DRV_NFAULT",
        PB11: "net.VREF_A_PWM", // TIM1 CH3
        PB12: "net.VREF_B_PWM", // TIM1 CH4 (TIM1 remap 2)
        PB10: "net.DRV_NSLEEP",
        PB9: "net.DRV_APHASE",
        PB8: "net.DRV_ENBL", // both bridges
        PB7: "net.DRV_BPHASE",
        PB6: "net.DRV_AI0",
        PB1: "net.DRV_AI1",
        PB4: "net.DRV_BI0",
        PB3: "net.DRV_BI1",
        // Telemetry
        PA4: "net.ISEN_A_ADC", // ADC4
        PA5: "net.ISEN_B_ADC", // ADC5
        PA6: "net.TEMP_SENSE", // ADC6
        PB0: "net.VBUS_SENSE", // ADC8
      }}
    />
    <C name="C_VDD1" value="100nF" jlc={JLC.c100n} a={V3V3} b={GND} />
    <C name="C_VDD2" value="1uF" jlc={JLC.c1u} a={V3V3} b={GND} />
    <C name="C_RST" value="100nF" jlc={JLC.c100n} a="net.RST" b={GND} />

    {/* BOOT: hold while plugging in the DATA port. The pull-down keeps D+ low at
        power-up when nothing is plugged into the DATA port. */}
    <R name="R_BOOT" value="1k" jlc={JLC.r1k} a={V3V3} b="net.BOOT_SW" />
    <TS_1187A_B_A_B name="SW_BOOT" {...P("SW_BOOT")} connections={{ A: "net.BOOT_SW", C: "net.USB_DP" }} />
    <R name="R_DP_PD" value="100k" jlc={JLC.r100k} a="net.USB_DP" b={GND} />

    {/* Programming / debug pads below the MCU, left to right: 3V3, SWDIO, SWCLK, RST, GND */}
    <connector
      name="J_DBG"
      doNotPlace
      pcbX={-6}
      pcbY={-19.8}
      pinLabels={{ pin1: ["V3V3"], pin2: ["SWDIO"], pin3: ["SWCLK"], pin4: ["RST"], pin5: ["GND"] }}
      connections={{ V3V3, SWDIO: "net.SWDIO_SDA", SWCLK: "net.SWCLK_SCL", RST: "net.RST", GND }}
      footprint={
        <footprint insertionDirection="from_z_pos">
          {[-3.6, -1.8, 0, 1.8, 3.6].map((x, i) => (
            <Fragment key={x}><smtpad portHints={[`pin${i + 1}`]} shape="circle" radius="0.6mm" pcbX={x} pcbY={0} layer="top" /></Fragment>
          ))}
          <courtyardrect pcbX={0} pcbY={0} width="8.9mm" height="1.7mm" />
        </footprint>
      }
    />
  </>
)

/** DATA USB-C port: USB 2.0 FS straight to the MCU. */
const DataUsb = () => (
  <>
    <TYPE_C_16PIN_2MD_073_
      name="J_USB"
      {...P("J_USB")}
      allowOffBoard // the shell overhangs the board edge by 1.2 mm, as on v1.0.58
      noConnect={["SBU1", "SBU2"]}
      connections={{
        VBUS1: "net.USB_5V", VBUS2: "net.USB_5V",
        GND1: GND, GND2: GND,
        EH1: GND, EH2: GND, EH3: GND, EH4: GND,
        CC1: "net.USB_CC1", CC2: "net.USB_CC2",
        Dp1: "net.USB_DP", Dp2: "net.USB_DP",
        Dn1: "net.USB_DM", Dn2: "net.USB_DM",
      }}
    />
    <R name="R_CC1" value="5.1k" jlc={JLC.r5k1} a="net.USB_CC1" b={GND} />
    <R name="R_CC2" value="5.1k" jlc={JLC.r5k1} a="net.USB_CC2" b={GND} />
  </>
)

/**
 * 3.3 V for the MCU from whichever port has power: DATA VBUS (5 V) or the
 * fused PWR VBUS (5-20 V), diode-ORed into a 30 V-input LDO. The diodes are
 * low-leakage 1N4148W so 20 V can never reach the DATA port.
 */
const LogicSupply = () => (
  <>
    <A_1N4148W name="D_VBUS" {...P("D_VBUS")} connections={{ anode: "net.USB_5V", cathode: "net.VSYS" }} />
    <A_1N4148W name="D_VM" {...P("D_VM")} connections={{ cathode: "net.VSYS" }} />
    {/* U3's GND pin has its own via in lib/power-routes */}
    <HT7533_1 name="U3" {...P("U3")} connections={{ VIN: "net.VSYS", TAB: "net.VSYS", VOUT: V3V3 }} />
    <C name="C_VSYS" value="1uF" footprint="0603" maxVoltageRating="50V" jlc={JLC.c1u50V} a="net.VSYS" b={GND} />
    <C name="C_3V3" value="10uF" footprint="0603" jlc={JLC.c10u} a={V3V3} b={GND} />
  </>
)

/**
 * PWR USB-C port. The MCU is the USB-PD sink. The 5.1k Rd resistors are
 * external so a charger turns VBUS on before the MCU has power.
 */
const UsbPdSink = () => (
  <>
    <TYPE_C_16PIN_2MD_073_
      name="J_MOTOR_USB"
      {...P("J_MOTOR_USB")}
      allowOffBoard // the shell overhangs the board edge by 1.2 mm, as on v1.0.58
      noConnect={["SBU1", "SBU2", "Dp1", "Dp2", "Dn1", "Dn2"]}
      connections={{
        GND1: GND, GND2: GND,
        EH1: GND, EH2: GND, EH3: GND, EH4: GND,
        CC1: "net.PD_CC1", CC2: "net.PD_CC2",
      }}
    />
    <R name="R_PD_CC1" value="5.1k" jlc={JLC.r5k1} a="net.PD_CC1" b={GND} />
    <R name="R_PD_CC2" value="5.1k" jlc={JLC.r5k1} a="net.PD_CC2" b={GND} />
  </>
)

/** PWR VBUS -> fuse -> reverse/regeneration blocking Schottky -> VMOTOR. Wired in lib/power-routes. */
const MotorSupply = () => (
  <>
    {/* 3 A / 72 V one-time chip fuse */}
    <LTC1206_1300TS name="F_MOTOR_VBUS" {...P("F_MOTOR_VBUS")} />
    <SS34 name="D_MOTOR_BLOCK" {...P("D_MOTOR_BLOCK")} />
    {/* 100 uF / 35 V aluminium electrolytic, 6.3 x 5.4 mm. pin1 is positive. */}
    <VT1V101M_CRE54
      name="C_MOTOR_BULK"
      // Review-only mechanical envelope from the Variant 2 fit study.
      cadModel={{ stlUrl: "./assets/bulk-envelope.stl" }}
      {...P("C_MOTOR_BULK")}
      connections={{ pin2: GND }}
      maxDecouplingTraceLength={30}
    />
    {/* 22 V stand-off, 35.5 V maximum clamp, against the SS8812T's 38 V supply limit. */}
    <SMAJ22CA name="D_MOTOR_TVS" {...P("D_MOTOR_TVS")} connections={{ pin2: GND }} />
  </>
)

/**
 * SS8812T dual H-bridge. Winding current = VREF / (5 * 0.25 ohm), scaled by
 * xI1:xI0 (00 = 100 %, 01 = 71 %, 10 = 38 %, 11 = off). The two bridge
 * enables share one MCU pin; 11 turns a single winding off. Each VREF is half of
 * a filtered MCU PWM, so 100 % duty is 1.65 V = 1.32 A and the reset state is
 * zero current. nSLEEP and nRESET share one pin and are pulled low inside the
 * driver, which keeps it off until the firmware raises PB10.
 */
const StepperDriver = () => (
  <>
    <SS8812T_ET_TP
      name="DRIVER"
      {...P("DRIVER")}
      {...S("DRIVER")}
      noConnect={["DECAY"]} // open = mixed decay
      connections={{
        // CP1/CP2/VCP, VMA/VMB, AOUT/BOUT, ISENA/ISENB and AVREF/BVREF are hand-routed in lib/power-routes
        V3P3OUT: "net.DRV_3V3",
        GND1: GND, GND2: GND, GND3: GND,
        nRESET: "net.DRV_NSLEEP",
        nSLEEP: "net.DRV_NSLEEP",
        nFAULT: "net.DRV_NFAULT", // open drain, MCU pull-up
        APHASE: "net.DRV_APHASE",
        AENBL: "net.DRV_ENBL",
        BENBL: "net.DRV_ENBL",
        BPHASE: "net.DRV_BPHASE",
        AI0: "net.DRV_AI0",
        AI1: "net.DRV_AI1",
        BI0: "net.DRV_BI0",
        BI1: "net.DRV_BI1",
      }}
    />
    <C name="C_CP" value="10nF" maxVoltageRating="50V" jlc={JLC.c10n50V} />
    <C name="C_VCP" value="100nF" maxVoltageRating="50V" jlc={JLC.c100n50V} />
    <R name="R_VCP" value="1M" jlc={JLC.r1M} />
    {/* Both grounds reach the planes through the top pour (C_VMB also has its own via), so
        the length of the extra routed ground trace is not what decouples them. */}
    <C name="C_VMA" value="100nF" maxVoltageRating="50V" jlc={JLC.c100n50V} b={GND} maxDecouplingTraceLength={15} />
    <C name="C_VMB" value="100nF" maxVoltageRating="50V" jlc={JLC.c100n50V} b={GND} maxDecouplingTraceLength={15} />
    <C name="C_VM1" value="1uF" footprint="0603" maxVoltageRating="50V" jlc={JLC.c1u50V} b={GND} maxDecouplingTraceLength={15} />
    <C name="C_VM2" value="1uF" footprint="0603" maxVoltageRating="50V" jlc={JLC.c1u50V} b={GND} maxDecouplingTraceLength={15} />
    <C name="C_DRV_3V3" value="1uF" jlc={JLC.c1u} a="net.DRV_3V3" b={GND} />

    {(["A", "B"] as const).map((w) => (
      <Fragment key={w}>
        <R name={`R_VREF_${w}_S`} value="10k" jlc={JLC.r10k} b={`net.VREF_${w}_PWM`} />
        <R name={`R_VREF_${w}_G`} value="10k" jlc={JLC.r10k} b={GND} />
        <C name={`C_VREF_${w}`} value="100nF" jlc={JLC.c100n} b={GND} />
        <RL12FTNR250 name={`R_ISEN_${w}`} {...P(`R_ISEN_${w}`)} {...S(`R_ISEN_${w}`)} connections={{ pin2: GND }} />
      </Fragment>
    ))}

    {/* Motor cable: PHR-4, pins 1-4 = A+, A-, B+, B- (same as v1.0.58). */}
    <BX_PH2_0_4PWT name="J1" {...P("J1")} {...S("J1")} noConnect={["pin5", "pin6"]} />
  </>
)

/**
 * Telemetry on the MCU's ADC:
 *   ADC8 PB0  PWR-port VBUS / 11 (100k:10k), 21 V -> 1.91 V
 *   ADC6 PA6  board temperature, 10k NTC (B 3950) to GND, 10k pull-up
 *   ADC4 PA4  winding A regulation-shunt voltage, 0.25 V/A
 *   ADC5 PA5  winding B regulation-shunt voltage, 0.25 V/A
 */
const Telemetry = () => (
  <>
    <R name="R_VBUS_TOP" value="100k" jlc={JLC.r100k} b="net.VBUS_SENSE" />
    <R name="R_VBUS_BOT" value="10k" jlc={JLC.r10k} a="net.VBUS_SENSE" b={GND} />
    <C name="C_VBUS_SENSE" value="100nF" jlc={JLC.c100n} a="net.VBUS_SENSE" b={GND} />

    <R name="R_NTC_PU" value="10k" jlc={JLC.r10k} a={V3V3} b="net.TEMP_SENSE" />
    <R name="RT1" value="10k" jlc={JLC.ntc10k} a="net.TEMP_SENSE" b={GND} />
    <C name="C_NTC" value="100nF" jlc={JLC.c100n} a="net.TEMP_SENSE" b={GND} />

    <R name="R_ADC_A" value="1k" jlc={JLC.r1k} b="net.ISEN_A_ADC" />
    <C name="C_ADC_A" value="10nF" jlc={JLC.c10n50V} a="net.ISEN_A_ADC" b={GND} />
    <R name="R_ADC_B" value="1k" jlc={JLC.r1k} b="net.ISEN_B_ADC" />
    <C name="C_ADC_B" value="10nF" jlc={JLC.c10n50V} a="net.ISEN_B_ADC" b={GND} />
  </>
)

/**
 * Common-anode RGB status LED on 3.3 V, sunk directly by PA0-PA2, and a
 * passive piezo buzzer driven by PA7 (loudest near 4 kHz). The buzzer draws
 * a few mA, so it works on either port's power.
 */
const StatusLedAndBuzzer = () => (
  <>
    <NH_B1515RGBA_GF
      name="D_STATUS"
      {...P("D_STATUS")}
      connections={{ pin2: V3V3, RED: "net.LED_R_K", GREEN: "net.LED_G_K", BLUE: "net.LED_B_K" }}
    />
    {(["R", "G", "B"] as const).map((c) => (
      <Fragment key={c}>
        <R name={`R_LED_${c}`} value="330" jlc={JLC.r330} a={`net.LED_${c}_K`} b={`net.LED_${c}`} />
      </Fragment>
    ))}

    <FUET_1230 name="BZ1" {...P("BZ1")} connections={{ pin1: "net.BUZZ_R", pin2: GND }} />
    <R name="R_BUZZ" value="330" jlc={JLC.r330} a="net.BUZZ_R" b="net.BUZZ" />
  </>
)

/** Optional AS5600 on the motor axis (bottom side), not populated. Shares the SWD pins. */
const OptionalEncoder = () => (
  <>
    <AS5600_ASOM
      name="U_ENCODER"
      doNotPlace
      layer="bottom"
      pcbX={0}
      pcbY={0}
      noConnect={["OUT", "PGO"]}
      connections={{
        VDD5V: V3V3,
        VDD3V3: V3V3,
        GND,
        DIR: GND,
        SDA: "net.SWDIO_SDA",
        SCL: "net.SWCLK_SCL",
      }}
    />
    <C name="C_ENCODER" value="100nF" jlc={JLC.c100n} a={V3V3} b={GND} doNotPlace />
    <C name="C_ENCODER_BULK" value="1uF" jlc={JLC.c1u} a={V3V3} b={GND} doNotPlace />
    <R name="R_ENC_SDA" value="5.1k" jlc={JLC.r5k1} a="net.SWDIO_SDA" b={V3V3} />
    <R name="R_ENC_SCL" value="5.1k" jlc={JLC.r5k1} a="net.SWCLK_SCL" b={V3V3} />
  </>
)

const MountingAndMarkings = () => (
  <>
    {[-15.5, 15.5].flatMap((x) =>
      [-15.5, 15.5].map((y) => (
        <chip
          key={`${x}:${y}`}
          doNotPlace
          name={`MH${(x > 0 ? 2 : 0) + (y > 0 ? 1 : 0) + 1}`}
          pcbX={x}
          pcbY={y}
          pinLabels={{ pin1: ["GND"] }}
          pinAttributes={{ pin1: { isPassive: true } }}
          connections={{ pin1: GND }}
          footprint={
            <footprint>
              <platedhole portHints={["pin1"]} shape="circle" holeDiameter="3.3mm" outerDiameter="5.6mm" />
              {/* keep-out for the M3 screw head */}
              <courtyardcircle pcbX={0} pcbY={0} radius="2.8mm" />
            </footprint>
          }
        />
      )),
    )}
    <group pcbX={0} pcbY={0} pcbStyle={{ silkscreenTextVisibility: "visible" }}>
    {/* Back-side coordinates are in board space, so DATA appears on the right from underneath. */}
    <silkscreentext text="DATA" layer="bottom" pcbX={-6} pcbY={18.5} fontSize="2.2mm" isKnockout knockoutPadding="0.25mm" />
    <silkscreentext text="PWR" layer="bottom" pcbX={7} pcbY={18.5} fontSize="2.2mm" isKnockout knockoutPadding="0.25mm" />
    <silkscreengraphic imageUrl={tscircuitBottomLogo} width="5.5mm" height="5.708244mm" layer="bottom" pcbX={14.2} pcbY={8.35} />
    <silkscreentext text="Made by AI with tscircuit" layer="bottom" pcbX={10.7} pcbY={9.55} fontSize="1.55mm" anchorAlignment="center_left" />
    <silkscreentext text="USAGE: motorcontrol.tscircuit.com" layer="bottom" pcbX={10.7} pcbY={7.2} fontSize="1.32mm" anchorAlignment="center_left" />
    {/* The Gerber font leaves the colon position blank. Add its two ink dots. */}
    <silkscreencircle layer="bottom" pcbX={5.7} pcbY={7.27} radius="0.095mm" isFilled />
    <silkscreencircle layer="bottom" pcbX={5.7} pcbY={6.94} radius="0.095mm" isFilled />
    <silkscreenpath layer="bottom" route={[{ x: -11, y: -4.65 }, { x: 11, y: -4.65 }]} strokeWidth="0.22mm" />
    <silkscreentext text="DEVELOPMENT USE ONLY" layer="bottom" pcbX={0} pcbY={-6.75} fontSize="2mm" />
    <silkscreentext text="NOT FCC APPROVED" layer="bottom" pcbX={0} pcbY={-9.45} fontSize="2mm" />
    <silkscreentext text="NOT FOR RESALE" layer="bottom" pcbX={0} pcbY={-12.15} fontSize="2mm" />
    <silkscreentext text="CH32X035 v0.6" layer="bottom" pcbX={0} pcbY={-18.55} fontSize="1.65mm" />
    <silkscreentext text="DATA" pcbX={-13.73} pcbY={19.35} fontSize="1.8mm" isKnockout knockoutPadding="0.18mm" />
    <silkscreentext text="PWR" pcbX={13.9} pcbY={19.35} fontSize="1.8mm" isKnockout knockoutPadding="0.18mm" />
    </group>
  </>
)

export default function MotorControllerMin({
  children,
  routingDisabled = false,
}: {
  children?: React.ReactNode
  routingDisabled?: boolean
} = {}) {
  return (
    <board
      layers={4}
      thickness="1.6mm"
      outline={nema17Outline}
      routingDisabled={routingDisabled}
      // Only for the thermal vias in the driver's exposed pad; the autorouter may not use pads.
      isViaInPadAllowed
      autorouter={{ preset: "auto", allowViaInPad: false }}
      routeRemaining
      minViaHoleDiameter="0.3mm"
      minViaPadDiameter="0.5mm"
      minTraceWidth="0.15mm"
      // 0402-dense board: reference designators would only overprint each other,
      // so only the port and caution markings are printed.
      pcbStyle={{
        silkscreenFontSize: 0.6,
        silkscreenTextVisibility: "hidden",
        viaHoleDiameter: "0.3mm",
        viaPadDiameter: "0.5mm",
      }}
    >
      <net name="GND" isGroundNet />
      <net name="V3V3" isPowerNet nominalTraceWidth="0.3mm" />
      <net name="USB_5V" isPowerNet nominalTraceWidth="0.3mm" />
      <net name="VSYS" isPowerNet nominalTraceWidth="0.3mm" />

      {/* One schematic block per function, four A4 sheets; PCB positions stay absolute. */}
      <schematicsheet name="MCU" sheetIndex={0} />
      <schematicsheet name="Power" sheetIndex={1} />
      <schematicsheet name="Driver" sheetIndex={2} />
      <schematicsheet name="Sensing" sheetIndex={3} />
      <group name="controller" schSheetName="MCU" pcbX={0} pcbY={0} schX={2} schY={0}><Controller /></group>
      <group name="data_usb" schSheetName="MCU" pcbX={0} pcbY={0} schX={-8} schY={3}><DataUsb /></group>
      <group name="status" schSheetName="MCU" pcbX={0} pcbY={0} schX={-8} schY={-4}><StatusLedAndBuzzer /></group>
      <group name="usb_pd" schSheetName="Power" pcbX={0} pcbY={0} schX={-8} schY={2}><UsbPdSink /></group>
      <group name="motor_supply" schSheetName="Power" pcbX={0} pcbY={0} schX={1} schY={3}><MotorSupply /></group>
      <group name="logic_supply" schSheetName="Power" pcbX={0} pcbY={0} schX={1} schY={-4}><LogicSupply /></group>
      <group name="mounting" schSheetName="Power" pcbX={0} pcbY={0} schX={9} schY={0}><MountingAndMarkings /></group>
      <group name="stepper_driver" schSheetName="Driver" pcbX={0} pcbY={0} schX={0} schY={0}><StepperDriver /></group>
      <group name="telemetry" schSheetName="Sensing" pcbX={0} pcbY={0} schX={-5} schY={0}><Telemetry /></group>
      <group name="encoder" schSheetName="Sensing" pcbX={0} pcbY={0} schX={6} schY={0}><OptionalEncoder /></group>
      <PowerRoutes />
      {/* Preserve the verified signal and ground copper from v0.6.1. The saved
          layer transitions reuse ground stitching vias. Route the LED nets and
          3.3 V around this copper with the normal board clearance rules. */}
      <autoroutingphase
        phaseIndex={0}
        autorouter={{ allowViaInPad: true }}
        pcbTracePaths={signalRoutes.map((path) => fanoutTracePath.parse(path))}
      />

      {(["top", "inner1", "inner2", "bottom"] as const).map((layer) => (
        <Fragment key={layer}>
        <copperpour
          name={`GND_${layer.toUpperCase()}`}
          layer={layer}
          connectsTo="net.GND"
          clearance="0.21mm"
          padMargin="0.2mm"
          traceMargin="0.2mm"
          boardEdgeMargin="0.3mm"
          coveredWithSolderMask
        />
        </Fragment>
      ))}
      {children}
    </board>
  )
}
