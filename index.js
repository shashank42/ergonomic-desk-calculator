/**
 * Anthropometric workstation height calculator.
 *
 * Formulas derived from:
 * - ANSI/HFES 100-2007 (Human Factors Engineering of Computer Workstations)
 * - BIFMA G1-2013 (Ergonomics Guideline for Furniture Used in Office Work Spaces)
 * - OSHA Computer Workstations eTool (Monitor & Neutral Working Postures)
 * - Li et al., Sensors (2024), PMID 38793884 (Kitchen counter prep height 200-250 mm below standing elbow)
 *
 * Live interactive visual calculator:
 * https://upwiseposture.com/tools/ergonomic-height-calculator.html
 */

export const ANTHROPOMETRIC_RATIOS = Object.freeze({
  seatedPoplitealSeat: 0.255,
  seatedElbowDesk: 0.398,
  seatedArmrestAboveSeat: 0.138,
  seatedEyeHeight: 0.728,
  standingElbowHeight: 0.630,
  standingDeskElbowOffsetCm: 2.0,
  standingEyeHeight: 0.936,
  kitchenCounterOffsetMinCm: 25.0,
  kitchenCounterOffsetMaxCm: 20.0,
  standardOfficeDeskCm: 74.0,
  standardUsCounterCm: 91.4,
});

const CM_PER_INCH = 2.54;

/**
 * Round a value to one decimal place.
 * @param {number} value
 * @returns {number}
 */
function round1(value) {
  return Math.round(value * 10) / 10;
}

/**
 * Convert centimeters to inches (rounded to 1 decimal place).
 * @param {number} cm
 * @returns {number}
 */
export function cmToInches(cm) {
  return round1(cm / CM_PER_INCH);
}

/**
 * Convert feet and inches to centimeters (rounded to 1 decimal place).
 * @param {number} feet
 * @param {number} [inches=0]
 * @returns {number}
 */
export function feetInchesToCm(feet, inches = 0) {
  if (!Number.isFinite(feet) || !Number.isFinite(inches)) {
    throw new RangeError('feet and inches must be finite numbers');
  }
  return round1((feet * 12 + inches) * CM_PER_INCH);
}

/**
 * Format height in centimeters as feet and inches (e.g., 5'9").
 * @param {number} cm
 * @returns {string}
 */
export function formatFeetInches(cm) {
  const totalInches = Math.round(cm / CM_PER_INCH);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${feet}'${inches}"`;
}

/**
 * Calculate ergonomic sitting, standing, and kitchen prep heights from stature.
 *
 * @param {object} options
 * @param {number} options.heightCm - Barefoot body height in centimeters (100 to 240 cm).
 * @param {number} [options.shoeCm=2] - Typical footwear sole height in centimeters (0 to 10 cm).
 * @returns {object} Structured ergonomic specifications in both cm and inches.
 */
export function calculateErgonomicHeights({ heightCm, shoeCm = 2 } = {}) {
  if (!Number.isFinite(heightCm) || heightCm < 100 || heightCm > 240) {
    throw new RangeError('heightCm must be a finite number between 100 and 240 cm');
  }
  if (!Number.isFinite(shoeCm) || shoeCm < 0 || shoeCm > 10) {
    throw new RangeError('shoeCm must be a finite number between 0 and 10 cm');
  }

  const R = ANTHROPOMETRIC_RATIOS;

  const seatCm = heightCm * R.seatedPoplitealSeat + shoeCm;
  const sitDeskCm = heightCm * R.seatedElbowDesk + shoeCm;
  const armrestCm = heightCm * R.seatedArmrestAboveSeat;
  const sitEyeCm = heightCm * R.seatedEyeHeight + shoeCm;

  const standElbowCm = heightCm * R.standingElbowHeight + shoeCm;
  const standDeskCm = standElbowCm - R.standingDeskElbowOffsetCm;
  const standEyeCm = heightCm * R.standingEyeHeight + shoeCm;

  const counterMinCm = standElbowCm - R.kitchenCounterOffsetMinCm;
  const counterMaxCm = standElbowCm - R.kitchenCounterOffsetMaxCm;
  const counterIdealCm = (counterMinCm + counterMaxCm) / 2;

  return {
    input: {
      heightCm: round1(heightCm),
      heightFormatted: formatFeetInches(heightCm),
      shoeCm: round1(shoeCm),
    },
    sitting: {
      chairSeatHeightCm: round1(seatCm),
      chairSeatHeightIn: cmToInches(seatCm),
      deskHeightCm: round1(sitDeskCm),
      deskHeightIn: cmToInches(sitDeskCm),
      armrestAboveSeatCm: round1(armrestCm),
      armrestAboveSeatIn: cmToInches(armrestCm),
      monitorTopEdgeCm: round1(sitEyeCm),
      monitorTopEdgeIn: cmToInches(sitEyeCm),
      keyboardClearanceCm: [round1(sitDeskCm - 2), round1(sitDeskCm)],
      keyboardClearanceIn: [cmToInches(sitDeskCm - 2), cmToInches(sitDeskCm)],
      viewingDistanceCm: [50, 70],
      viewingDistanceIn: [20, 28],
      footrestRecommended: R.standardOfficeDeskCm - sitDeskCm > 3,
      standardDeskDeltaCm: round1(R.standardOfficeDeskCm - sitDeskCm),
    },
    standing: {
      elbowHeightCm: round1(standElbowCm),
      elbowHeightIn: cmToInches(standElbowCm),
      deskHeightCm: round1(standDeskCm),
      deskHeightIn: cmToInches(standDeskCm),
      monitorTopEdgeCm: round1(standEyeCm),
      monitorTopEdgeIn: cmToInches(standEyeCm),
      sitStandCycleMinutes: [30, 45],
    },
    kitchen: {
      prepCounterMinCm: round1(counterMinCm),
      prepCounterMaxCm: round1(counterMaxCm),
      prepCounterIdealCm: round1(counterIdealCm),
      prepCounterMinIn: cmToInches(counterMinCm),
      prepCounterMaxIn: cmToInches(counterMaxCm),
      prepCounterIdealIn: cmToInches(counterIdealCm),
      standardUsCounterDeltaCm: round1(counterIdealCm - R.standardUsCounterCm),
    },
  };
}

/**
 * Format a calculated ergonomic spec object as a concise terminal summary.
 * @param {ReturnType<typeof calculateErgonomicHeights>} specs
 * @param {'cm' | 'in'} [unit='cm']
 * @returns {string}
 */
export function formatSpecTable(specs, unit = 'cm') {
  const isIn = unit === 'in';
  const fmt = (cmVal, inVal) => (isIn ? `${inVal}"` : `${cmVal} cm`);
  const fmtRange = (cmArr, inArr) =>
    isIn ? `${inArr[0]}" - ${inArr[1]}"` : `${cmArr[0]} - ${cmArr[1]} cm`;

  const lines = [
    `Ergonomic Workstation Specs (Height: ${specs.input.heightCm} cm / ${specs.input.heightFormatted}, Shoes: ${specs.input.shoeCm} cm)`,
    '------------------------------------------------------------------------',
    'SITTING WORKSTATION (ANSI/HFES 100 / BIFMA G1 / OSHA)',
    `  Chair seat height      : ${fmt(specs.sitting.chairSeatHeightCm, specs.sitting.chairSeatHeightIn)}`,
    `  Sitting desk height    : ${fmt(specs.sitting.deskHeightCm, specs.sitting.deskHeightIn)}`,
    `  Armrest above seat     : ${fmt(specs.sitting.armrestAboveSeatCm, specs.sitting.armrestAboveSeatIn)}`,
    `  Monitor top edge       : ${fmt(specs.sitting.monitorTopEdgeCm, specs.sitting.monitorTopEdgeIn)}`,
    `  Viewing distance       : ${fmtRange(specs.sitting.viewingDistanceCm, specs.sitting.viewingDistanceIn)}`,
    `  74 cm (29") desk note  : ${
      specs.sitting.footrestRecommended
        ? `Standard desk is ~${Math.abs(specs.sitting.standardDeskDeltaCm)} cm high; raise chair & use a footrest.`
        : 'Close to standard desk height; keep forearms level.'
    }`,
    '',
    'STANDING WORKSTATION',
    `  Standing elbow height  : ${fmt(specs.standing.elbowHeightCm, specs.standing.elbowHeightIn)}`,
    `  Standing desk height   : ${fmt(specs.standing.deskHeightCm, specs.standing.deskHeightIn)}`,
    `  Standing monitor top   : ${fmt(specs.standing.monitorTopEdgeCm, specs.standing.monitorTopEdgeIn)}`,
    `  Sit-stand cycle        : ${specs.standing.sitStandCycleMinutes[0]}-${specs.standing.sitStandCycleMinutes[1]} min`,
    '',
    'KITCHEN PREP COUNTER (Li et al., Sensors 2024)',
    `  Ideal prep range       : ${fmtRange([specs.kitchen.prepCounterMinCm, specs.kitchen.prepCounterMaxCm], [specs.kitchen.prepCounterMinIn, specs.kitchen.prepCounterMaxIn])}`,
    `  Ideal midpoint         : ${fmt(specs.kitchen.prepCounterIdealCm, specs.kitchen.prepCounterIdealIn)}`,
    '',
    'Interactive visual tool  : https://upwiseposture.com/tools/ergonomic-height-calculator.html',
  ];
  return lines.join('\n');
}
