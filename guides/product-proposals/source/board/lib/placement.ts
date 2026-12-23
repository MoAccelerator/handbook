/**
 * Absolute board coordinates (mm), origin at the board centre, +Y toward the
 * USB-C edge. The outline and mounting pattern match the RP2040 motor
 * controller v1.0.58.
 */
type Placement = [x: number, y: number, rotation?: number]

const placement: Record<string, Placement> = {
  // --- mechanical / connectors ---
  // y is 0.17 mm off v1.0.58 so this receptacle's shell pegs land on the same holes
  J_USB: [-6, 16.87, 180],
  J_MOTOR_USB: [7, 16.87, 180],
  // PH-compatible header on its own land pattern; the solder tabs are where the JST part's were
  J1: [16.3125, -4.2, 90],
  SW_BOOT: [-4.95, 10.9],

  // --- CH32X035 ---
  U1: [-5.5, -11.6, 270],
  C_VDD1: [-10.0, -10.965, 270],
  C_VDD2: [-11.1, -10.965, 270],
  C_RST: [-10.3, -12.6, 180],
  R_BOOT: [-9.71, 9.6],
  R_DP_PD: [-10.9, -7.6, 90],

  // --- DATA USB-C ---
  R_CC1: [-9.71, 11.0],
  R_CC2: [-9.71, 12.2],

  // --- 3.3 V supply, fed from either port ---
  D_VBUS: [0.5, 14.5, 90],
  D_VM: [1.4, 10.89],
  U3: [1.25, 6.85, 90],
  C_VSYS: [-2.06, 3.9, 90],
  C_3V3: [-2.06, 6.9, 270],

  // --- PWR USB-C (USB-PD sink) ---
  R_PD_CC1: [7.2, 13.36],
  R_PD_CC2: [7.2, 12.26],

  // --- motor supply path ---
  F_MOTOR_VBUS: [7.1, 10.6, 180],
  D_MOTOR_BLOCK: [6.95, 6.6, 180],
  C_MOTOR_BULK: [5.2, -0.6, 180],
  D_MOTOR_TVS: [5.9, -19.2, 180],

  // --- stepper driver ---
  DRIVER: [4.3, -11.75, 90],
  C_CP: [8.75, -16.13, 90],
  C_VCP: [9.17, -14.675],
  R_VCP: [11.3, -15.6, 180],
  C_VMA: [11.05, -14.5],
  C_VMB: [9.25, -8.9, 90],
  C_VM1: [10.5, -17.85, 270],
  C_VM2: [12.0, -18.2, 270],
  // shunts lie between J1's housing and the lower-right mounting hole, pin1 (ISEN) on the left
  R_ISEN_A: [18.56, -11.67],
  R_ISEN_B: [12.5, -11.67],
  C_DRV_3V3: [0.8, -6.2, 180],
  // current-reference filters, pin1 (the VREF node) toward the driver
  R_VREF_A_S: [2.28, -5.6, 90],
  C_VREF_A: [3.34, -5.6, 90],
  R_VREF_A_G: [4.4, -5.6, 90],
  R_VREF_B_G: [5.6, -5.6, 90],
  C_VREF_B: [6.66, -5.6, 90],
  R_VREF_B_S: [7.72, -5.6, 90],

  // --- status LED and buzzer ---
  // Align the indicator with the buzzer, toward the edge opposite USB.
  D_STATUS: [-14.2, -8.0],
  R_LED_R: [-6.7, 5.5, 270],
  R_LED_G: [-5.5, 5.5, 270],
  R_LED_B: [-4.3, 5.5, 270],
  R_BUZZ: [-0.75, -16.2, 180],
  BZ1: [-14.2, 2.0],

  // --- telemetry ---
  R_VBUS_TOP: [10.6, 10.6, 90],
  R_VBUS_BOT: [-10.0, -17.0, 180],
  C_VBUS_SENSE: [-10.0, -18.06, 180],
  RT1: [-1.3, -6.2],
  R_NTC_PU: [-7.8, -17.0],
  C_NTC: [-7.8, -18.06, 180],
  R_ADC_A: [1.0, -17.3, 180],
  C_ADC_A: [-1.0, -17.3, 180],
  R_ADC_B: [1.0, -18.36, 180],
  C_ADC_B: [-1.0, -18.36, 180],

  // --- optional encoder support ---
  R_ENC_SDA: [-18.6, -4.95],
  R_ENC_SCL: [-18.6, -6.01],
  C_ENCODER: [-16.6, -4.95],
  C_ENCODER_BULK: [-16.6, -6.01],
}

/** Absolute position and rotation of a placed part (for anchoring hand-routed copper). */
export const placementOf = (name: string) => {
  const p = placement[name]
  if (!p) throw new Error(`Missing PCB placement for ${name}`)
  return { x: p[0], y: p[1], rotation: p[2] ?? 0 }
}

export const P = (name: string) => {
  const p = placement[name]
  if (!p) throw new Error(`Missing PCB placement for ${name}`)
  return { pcbX: p[0], pcbY: p[1], pcbRotation: p[2] ?? 0 }
}
