import { assembly } from "tscircuit"
import ProductDatasheet from "./proposal"
import Board from "./board/index.circuit"
import { Hardware } from "./hardware"
import { System } from "./system"

export default function Nema17() {
  return (
    <assembly.device name="CH_NEMA17">
      <Board>
        <System />
      </Board>
      <Hardware />
      <ProductDatasheet />
    </assembly.device>
  )
}
