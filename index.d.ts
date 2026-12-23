export interface ErgonomicCalculatorInput {
  /** Barefoot body height in centimeters (100–240 cm). */
  heightCm: number;
  /** Typical footwear sole height in centimeters (0–10 cm, default 2). */
  shoeCm?: number;
}

export interface SittingSpecs {
  chairSeatHeightCm: number;
  chairSeatHeightIn: number;
  deskHeightCm: number;
  deskHeightIn: number;
  armrestAboveSeatCm: number;
  armrestAboveSeatIn: number;
  monitorTopEdgeCm: number;
  monitorTopEdgeIn: number;
  keyboardClearanceCm: [number, number];
  keyboardClearanceIn: [number, number];
  viewingDistanceCm: [number, number];
  viewingDistanceIn: [number, number];
  footrestRecommended: boolean;
  standardDeskDeltaCm: number;
}

export interface StandingSpecs {
  elbowHeightCm: number;
  elbowHeightIn: number;
  deskHeightCm: number;
  deskHeightIn: number;
  monitorTopEdgeCm: number;
  monitorTopEdgeIn: number;
  sitStandCycleMinutes: [number, number];
}

export interface KitchenSpecs {
  prepCounterMinCm: number;
  prepCounterMaxCm: number;
  prepCounterIdealCm: number;
  prepCounterMinIn: number;
  prepCounterMaxIn: number;
  prepCounterIdealIn: number;
  standardUsCounterDeltaCm: number;
}

export interface ErgonomicSpecs {
  input: {
    heightCm: number;
    heightFormatted: string;
    shoeCm: number;
  };
  sitting: SittingSpecs;
  standing: StandingSpecs;
  kitchen: KitchenSpecs;
}

export declare const ANTHROPOMETRIC_RATIOS: Readonly<{
  seatedPoplitealSeat: number;
  seatedElbowDesk: number;
  seatedArmrestAboveSeat: number;
  seatedEyeHeight: number;
  standingElbowHeight: number;
  standingDeskElbowOffsetCm: number;
  standingEyeHeight: number;
  kitchenCounterOffsetMinCm: number;
  kitchenCounterOffsetMaxCm: number;
  standardOfficeDeskCm: number;
  standardUsCounterCm: number;
}>;

export declare function cmToInches(cm: number): number;
export declare function feetInchesToCm(feet: number, inches?: number): number;
export declare function formatFeetInches(cm: number): string;
export declare function calculateErgonomicHeights(options: ErgonomicCalculatorInput): ErgonomicSpecs;
export declare function formatSpecTable(specs: ErgonomicSpecs, unit?: 'cm' | 'in'): string;
