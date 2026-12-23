# ergonomic-desk-calculator

Zero-dependency ergonomic height calculator for **sitting desks, standing desks, chairs, monitors, and kitchen prep counters** — available as an **ES module (JS/TS)**, **CLI**, and drop-in **Swift** utility.

> **Interactive visual calculator (no login):** [upwiseposture.com/tools/ergonomic-height-calculator.html](https://upwiseposture.com/tools/ergonomic-height-calculator.html)

## Why this exists

Most "desk height" calculators only return a single sitting desk number without citing anthropometric sources, footwear clearance, or standing kitchen-prep ergonomics. This package implements transparent, peer-reviewed proportional ratios so developers, workspace tools, and wellness apps can compute repeatable workstation specs in metric (`cm`) and imperial (`in`).

## Quick start (CLI)

Requires Node.js 18+.

```bash
# Metric input (cm)
node cli.js 175

# Imperial input (feet/inches) barefoot
node cli.js --ft 5 --in 9 --shoes 0

# Machine-readable JSON
node cli.js 182 --json
```

Example output (`node cli.js 175`):

```text
Ergonomic Workstation Specs (Height: 175 cm / 5'9", Shoes: 2 cm)
------------------------------------------------------------------------
SITTING WORKSTATION (ANSI/HFES 100 / BIFMA G1 / OSHA)
  Chair seat height      : 46.6 cm
  Sitting desk height    : 71.7 cm
  Armrest above seat     : 24.2 cm
  Monitor top edge       : 129.4 cm
  Viewing distance       : 50 - 70 cm
  74 cm (29") desk note  : Close to standard desk height; keep forearms level.

STANDING WORKSTATION
  Standing elbow height  : 112.3 cm
  Standing desk height   : 110.3 cm
  Standing monitor top   : 165.8 cm
  Sit-stand cycle        : 30-45 min

KITCHEN PREP COUNTER (Li et al., Sensors 2024)
  Ideal prep range       : 87.3 - 92.3 cm
  Ideal midpoint         : 89.8 cm
```

## JavaScript / TypeScript API

```js
import { calculateErgonomicHeights, feetInchesToCm } from './index.js';

const specs = calculateErgonomicHeights({
  heightCm: feetInchesToCm(5, 9), // 175.3 cm
  shoeCm: 2,                      // 0 for barefoot
});

console.log(specs.sitting.deskHeightCm);    // 71.8
console.log(specs.standing.deskHeightCm);   // 110.4
console.log(specs.kitchen.prepCounterMinCm); // 87.4
```

## Swift (iOS / macOS)

Drop [`swift/ErgonomicCalculator.swift`](./swift/ErgonomicCalculator.swift) into any Swift 5.9+ target:

```swift
let specs = try ErgonomicCalculator.calculate(heightCm: 175, shoeCm: 2)
print("Sitting desk: \(specs.sittingDeskHeightCm) cm")
print("Standing desk: \(specs.standingDeskHeightCm) cm")
```

## Anthropometric Formulas & Standards

| Dimension | Formula (from barefoot stature `H` + footwear `S`) | Reference Standard |
| --- | --- | --- |
| Seated chair seat height | `0.255 × H + S` | ANSI/HFES 100-2007 & BIFMA G1-2013 (popliteal height) |
| Sitting desk / keyboard height | `0.398 × H + S` | ANSI/HFES 100-2007 (90–100° neutral elbow angle) |
| Armrest height above seat | `0.138 × H` | BIFMA G1-2013 (relaxed shoulder height) |
| Seated monitor top edge | `0.728 × H + S` | OSHA Computer Workstations eTool (at or slightly below eye level) |
| Standing elbow height | `0.630 × H + S` | ANSI/HFES 100-2007 |
| Standing desk height | `standingElbow − 2 cm` | OSHA / ANSI neutral wrist typing height |
| Standing monitor top edge | `0.936 × H + S` | OSHA neutral gaze angle (0° to −10°) |
| Kitchen prep counter height | `standingElbow − 20 to 25 cm` | Li et al., *Sensors* (2024), [PMID 39517953](https://pubmed.ncbi.nlm.nih.gov/39517953/) |

## Running tests

```bash
npm test
```

## Related free tools

Maintained alongside the free browser tools at [UpWise Posture](https://upwiseposture.com/tools/):

- [Interactive Desk, Chair, Monitor & Kitchen Counter Calculator](https://upwiseposture.com/tools/ergonomic-height-calculator.html) (live SVG workstation diagram + printable spec card)
- [30-Minute Microbreak Timer & Desk Reset](https://upwiseposture.com/tools/microbreak-timer.html) (evidence-backed 2-minute movement drills)
- [60-Second Posture Type Visual Self-Check](https://upwiseposture.com/tools/posture-type-check.html)
- [2026 Posture & Workplace Ergonomics Statistics Hub](https://upwiseposture.com/blog/posture-ergonomics-statistics.html) (PubMed-verified citations)

## License

MIT — see [LICENSE](./LICENSE).
