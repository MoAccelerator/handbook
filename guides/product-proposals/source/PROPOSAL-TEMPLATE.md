# [Model] [Product name] | Rev [ ] | [Date]

[Owner] · [Versioned product.circuit.tsx] · [PCB release] · [Firmware commit] · [Mechanical revision]

Use the common section order. Replace prompts with product data. The section numbers match the authoring guide.

## 1 Features

_List supported functions and settings with units. Distinguish software commands from measured performance._

- [Supported function with quantitative limit]
- [Supported modes]

## 2 Applications

_Name the intended uses, load and operating environment._

- [Use, environment and load]

## 3 Description

_State the function, configuration, supplied parts and external equipment. Identify each revision._

[Describe the product, the user and all external equipment.]

| Item | Configuration |
| --- | --- |
| Model | [Identifier] |
| Board | [Package and version] |
| Firmware | [Commit] |
| Housing | [Revision] |
| Included items | [Names and counts] |

## 4 Functional Block Diagram

_Render systemblock.page from TSX. Label directions, rails and interfaces. Bind blocks to actual component references._

[Insert the system diagram compiled from systemblock.page and label signal direction and power paths.]

## 5 Pin Configuration and Functions

_Give the viewing direction, pin 1, pin assignments, mating parts, indicators, programming access and cable orientation._

| Ref / pin | Signal | Direction | Function and mating part |
| --- | --- | --- | --- |
| [ID] | [Net] | [In/out] | [Function] |

## 6 Specifications

_List conditions, min/typ/max, units and sources. Separate device ratings, operating targets, protections and measured limits._

| Parameter | Conditions | Min | Typ | Max | Unit |
| --- | --- | --- | --- | --- | --- |
| [Limit] | [Conditions and evidence] |  |  |  | [Unit] |

## 7 Functional Description

_Explain control, power flow, modes, timing, limits and fault recovery. Show the governing calculation or waveform._

[Describe operational states, controls, power paths, protection, governing equations and how to recover.]

## 8 Design Tradeoffs

_Compare a baseline at the same quantity. Quantify cost, capability lost, effect on the user and the validation needed._

| Choice | Baseline | Proposal | USD change / board | Consequence and check |
| --- | --- | --- | --- | --- |
| [Change] | [Old] | [New] | [Delta] | [Tradeoff] |

## 9 Mechanical Data

_Show fitted and exploded views and a dimensioned section. Specify datums, tolerances, materials, clearances and hardware._

[Insert installed, exploded and section drawings. Give dimensions, fit, hardware, material and tolerance.]

## 10 Assembly Instructions

_Give the fit, orientation, fastener engagement and access details specific to the assembly._

1. [Assembly datum and orientation]
2. [Install each part, identify its mating face]
3. [Fastener direction, engagement and tool access]

## 11 Bill of Materials

_Link every LCSC ID to its part page. Include references, manufacturer part number, fitted quantity and USD per board at Q100._

| Refs | Part or value | Manufacturer part no. | LCSC | Qty | USD / board |
| --- | --- | --- | --- | --- | --- |
| [Refs] | [Value] | [MPN] | [ID] | [Qty] | [Billed cost / 100] |

## 12 Unit Cost

_Separate fabrication, assembly, components, delivery, final hardware, test, yield and packing. Identify unquoted items._

| Category | Basis | USD per board or unit |
| --- | --- | --- |
| Fabrication | [Source and allocation] | [Value or open] |
| Assembly | [Source and allocation] | [Value or open] |
| Parts | [Source and allocation] | [Value or open] |
| Factory PCBA | [Source and allocation] | [Value or open] |
| Freight, import, tax | [Source and allocation] | [Value or open] |
| Delivered PCBA | [Source and allocation] | [Value or open] |
| Hardware and harness | [Source and allocation] | [Value or open] |
| Labor, test, yield, packing | [Source and allocation] | [Value or open] |
| Finished unit | [Source and allocation] | [Value or open] |

## 13 Bring-Up Procedure

_Give only the steps required to program the device. Name the port, boot sequence and flash command, if needed._

[Enter the bootloader using the device-specific port and button sequence. Include the flash command only if required.]

## 14 Verification and Qualification

_Record results by revision, sample size and conditions. Identify the specific measurement or rating still needed._

| Test | Revision and sample | Result | Remaining qualification |
| --- | --- | --- | --- |
| [Method] | [Setup, count] | [Measurement] | [Required evidence] |

## 15 References and Revision History

_Link the released design, source data, firmware, CAD and logs. State the decision requested and changes since the previous issue._

[Link the sources, date, revision changes and action requested.]

### Final checks

- [ ] Pin all design revisions. Keep the published PCB, 3D model, population and estimate consistent.
- [ ] Check system and pin diagrams at full print size. Follow a net through the board, connector, BOM and supplier page.
- [ ] Trace a fastener from its tool access to its thread. Verify the fitted geometry and the insertion path.
- [ ] Match the component total to section 12 and show every cost in USD per board at Q100.
- [ ] Keep bring-up to the programming sequence. Put ratings in section 6 and evidence in section 14.
- [ ] Deliver the product PDF, versioned TSX, mechanical source, priced BOM and test record.
