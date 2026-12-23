import { readFileSync } from "node:fs"
import { placementOf } from "./board/lib/placement"
import { seats } from "./hardware"
import { Fragment } from "react"
const ink = "#000000",
  blue = "#000000",
  grey = "#181818",
  amber = "#222222"
export function Plan() {
  const scale = 260 / 46,
    cx = 264.5,
    cy = 145
  const point = (name: string) => {
    const p = placementOf(name)
    return [cx + p.x * scale, cy - p.y * scale]
  }
  function mark(
    ref: string,
    label: string,
    why: string,
    side: "L" | "R",
    y: number,
    shift = [0, 0],
  ) {
    const [xx, yy] = point(ref),
      x = xx + shift[0],
      z = yy + shift[1],
      left = side === "L"
    const xt = left ? 3 : 526,
      end = left ? 103 : 426,
      knee = left ? 126 : 403
    const points = `${x},${z} ${knee},${y} ${end},${y}`
    return (
      <g key={ref} textAnchor={left ? "start" : "end"}>
        <polyline
          points={points}
          fill="none"
          stroke="white"
          strokeWidth={2.7}
          strokeLinejoin="round"
        />
        <polyline points={points} fill="none" stroke={blue} strokeWidth={0.95} />
        <circle cx={x} cy={z} r={3.1} fill={blue} stroke="white" strokeWidth={1.35} />
        <text x={xt} y={y - 1.1} fontSize={11.15} fontWeight={600} fill={ink}>
          {label}
        </text>
        <text x={xt} y={y + 10.5} fontSize={10.45} fill={grey}>
          {why}
        </text>
      </g>
    )
  }
  const xL = cx + seats[0].x * scale,
    xR = cx + seats[2].x * scale
  return (
    <svg
      viewBox="0 0 529 305"
      role="img"
      aria-label="Board component-side drawing, USB at the top. DATA is left. J1 is on the right edge with pin 1 lowest."
    >
      <image
        style={{ filter: "grayscale(1)" }}
        href="top.png"
        x={cx - 130}
        y={cy - 130}
        width={260}
        height={260}
      />
      {mark("J_USB", "DATA", "Host and loader", "L", 24, [0, -9])}
      {mark("SW_BOOT", "SW_BOOT", "USB recovery", "L", 74)}
      {mark("BZ1", "BZ1", "Piezo buzzer", "L", 126)}
      {mark("D_STATUS", "D_STATUS", "RGB indicator", "L", 187)}
      {mark("U1", "U1", "CH32X035G8R6", "L", 227)}
      {mark("J_MOTOR_USB", "PWR", "USB-PD input", "R", 24, [0, -9])}
      {mark("F_MOTOR_VBUS", "F_MOTOR_VBUS", "Input fuse", "R", 72)}
      {mark("C_MOTOR_BULK", "C_MOTOR_BULK", "100 µF, polarized", "R", 118)}
      {mark("J1", "J1", "PH, 2.0 mm", "R", 159, [16, 0])}
      {mark("DRIVER", "DRIVER", "SS8812T-ET-TP", "R", 226)}
      <path d="M 385 186 l 8 -4 v 8 z" fill={amber} />
      <text x={397} y={189} fontSize={10.55} fontWeight={600} fill={amber}>
        Pin 1
      </text>
      <path
        d={`M${xL} 244 V293 M${xR} 244 V293 M${xL} 286 H${xR}`}
        stroke={grey}
        strokeWidth={0.7}
        fill="none"
      />
      <path d={`M${xL} 286 l6 -2.3 v4.6 z M${xR} 286 l-6 -2.3 v4.6 z`} fill={grey} />
      <rect x={cx - 43} width={86} y={279} height={15} fill="white" />
      <text x={cx} y={289.5} fontSize={10.75} textAnchor="middle" fill={ink} fontWeight={600}>
        31.00 mm
      </text>
      <text x={3} y={289} fontSize={10.35} fill={grey}>
        4 × Ø3.30 plated
      </text>
      <text x={526} y={289} textAnchor="end" fontSize={10.35} fill={grey}>
        31.00 mm both axes
      </text>
    </svg>
  )
}

export function Section() {
  // Nominal section on one fastener axis, true scale within the drawing.
  const x = 103,
    unit = 10,
    y = 119
  const px = (mm: number) => x + mm * unit,
    py = (mm: number) => y - mm * unit
  function dim(dx: number, a: number, b: number, label: string, side = 1) {
    let xx = px(dx),
      ya = py(a),
      yb = py(b)
    return (
      <g stroke={grey} strokeWidth={0.65}>
        <path
          d={`M${px(4.4 * side)} ${ya}H${xx + 4 * side}M${px(4.4 * side)} ${yb}H${xx + 4 * side}M${xx} ${ya}V${yb}`}
          fill="none"
        />
        <path d={`M${xx} ${ya}l-1.8 -4h3.6zM${xx} ${yb}l-1.8 4h3.6z`} fill={grey} />
        <text
          x={xx + 5 * side}
          y={(ya + yb) / 2 + 3}
          stroke="none"
          textAnchor={side === 1 ? "start" : "end"}
          fontSize={10.45}
          fill={ink}
          fontWeight={600}
        >
          {label}
        </text>
      </g>
    )
  }
  return (
    <svg
      viewBox="0 0 218 162"
      role="img"
      aria-label="Cross section through a head seat, the cover foot and a plated board hole. Under-head stack before any insulation is 7.20 mm."
    >
      <defs>
        <pattern
          id="hatch"
          patternUnits="userSpaceOnUse"
          width={4}
          height={4}
          patternTransform="rotate(45)"
        >
          <rect width={4} height={4} fill="#ffffff" />
          <path d="M0 0V4" stroke="#888888" strokeWidth={1.3} />
        </pattern>
      </defs>
      {[-1, 1].map((k) => (
        <g key={k} transform={`translate(${x},${y}) scale(${k},1)`}>
          <path
            d="M18 0H25.5V-13.5H42V-82H53V-102H33V-56H18Z"
            fill="url(#hatch)"
            stroke={blue}
            strokeWidth={0.8}
          />
          <path d="M16.5 0H53V16H16.5Z" fill="#cecece" stroke="#000000" strokeWidth={0.8} />
          <path d="M28 0H16.5V16H28" fill="none" stroke="#333333" strokeWidth={1.8} />
        </g>
      ))}
      <path
        d="M88 149V63H75.5V35Q75.5 33 78 33H128Q130.5 33 130.5 35V63H118V149L110 146L96 152Z"
        fill="#dddddd"
        stroke={ink}
        strokeWidth={0.9}
      />
      <path d="M90 33V47H116V33" stroke={ink} strokeWidth={0.9} fill="white" />
      <path d="M103 6V157" stroke={grey} strokeWidth={0.55} strokeDasharray="7,2,1,2" />
      {dim(-6.2, 0, 10.2, "10.20", -1)}
      {dim(6.45, 0, 5.6, "5.60")}
      {dim(6.45, -1.6, 0, "1.60")}
    </svg>
  )
}
export function PhasePlot() {
  const { wave, shift } = JSON.parse(readFileSync("inputs/drive.json", "utf8"))
  const levels = [0, 0.38, 0.71, 1]
  const value = (i: number) => Math.sign(wave[i % 16]) * levels[Math.abs(wave[i % 16])]
  function trace(off: number, col: string) {
    const points = Array.from(
      { length: 16 },
      (_, i) => `H${42 + (i + 1) * 22.5}${i < 15 ? "V" + (100 - 84 * value(i + 1 + off)) : ""}`,
    ).join("")
    return (
      <path
        d={`M42 ${100 - 84 * value(off)}${points}`}
        fill="none"
        stroke={col}
        strokeDasharray={off ? "5 2.4" : undefined}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    )
  }
  return (
    <svg
      viewBox="0 0 529 210"
      role="img"
      aria-label="Sixteen signed phase-current commands from the firmware table over one electrical cycle."
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <Fragment key={i}>
          <path
            stroke="#999999"
            strokeDasharray="2 2"
            strokeWidth={0.65}
            d={`M${42 + i * 90} 10V190`}
          />
          <text x={42 + i * 90} y={203} textAnchor="middle" fontSize="9.1" fill={grey}>
            {i * 4}
          </text>
        </Fragment>
      ))}
      {[1, 0.71, 0.38, 0, -0.38, -0.71, -1].map((level) => (
        <Fragment key={level}>
          <path
            stroke={level === 0 ? "#777777" : "#bbbbbb"}
            strokeWidth={0.65}
            d={`M42 ${100 - level * 84}H402`}
          />
          <text x={35} y={103 - level * 84} fontSize={8.9} textAnchor="end" fill={grey}>
            {level === 0 ? "0" : (level > 0 ? "+" : "−") + Math.round(100 * Math.abs(level)) + "%"}
          </text>
        </Fragment>
      ))}
      {trace(0, blue)}
      {trace(shift, amber)}
      <path d="M422 69H439" stroke={blue} strokeWidth={2} />
      <path d="M422 86H439" strokeDasharray="5 2.4" stroke={amber} strokeWidth={2} />
      <g fill={ink} fontSize={9.3}>
        <text x={444} y={72}>
          Winding A
        </text>
        <text x={444} y={89}>
          Winding B
        </text>
      </g>
      <g fill={grey} fontSize={8.6}>
        <text x={422} y={116}>
          Quarter-step index
        </text>
        <text x={422} y={128}>
          16 per cycle
        </text>
      </g>
    </svg>
  )
}
