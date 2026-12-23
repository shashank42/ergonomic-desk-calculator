import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  calculateErgonomicHeights,
  cmToInches,
  feetInchesToCm,
  formatFeetInches,
  formatSpecTable,
} from '../index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cliPath = path.resolve(__dirname, '../cli.js');

describe('ergonomic-desk-calculator', () => {
  it('computes accurate specs for 175 cm (5\'9") with default 2 cm shoes', () => {
    const res = calculateErgonomicHeights({ heightCm: 175 });
    assert.equal(res.input.heightCm, 175);
    assert.equal(res.input.heightFormatted, `5'9"`);
    assert.equal(res.sitting.chairSeatHeightCm, 46.6);
    assert.equal(res.sitting.deskHeightCm, 71.7);
    assert.equal(res.sitting.armrestAboveSeatCm, 24.2);
    assert.equal(res.sitting.monitorTopEdgeCm, 129.4);
    assert.equal(res.sitting.footrestRecommended, false);
    assert.equal(res.standing.elbowHeightCm, 112.3);
    assert.equal(res.standing.deskHeightCm, 110.3);
    assert.equal(res.standing.monitorTopEdgeCm, 165.8);
    assert.equal(res.kitchen.prepCounterMinCm, 87.3);
    assert.equal(res.kitchen.prepCounterMaxCm, 92.3);
  });

  it('recommends a footrest on a standard 74 cm desk for shorter statures (155 cm barefoot)', () => {
    const res = calculateErgonomicHeights({ heightCm: 155, shoeCm: 0 });
    assert.equal(res.sitting.deskHeightCm, 61.7);
    assert.equal(res.sitting.footrestRecommended, true);
    assert.ok(res.sitting.standardDeskDeltaCm > 10);
  });

  it('handles tall statures (195 cm) cleanly', () => {
    const res = calculateErgonomicHeights({ heightCm: 195, shoeCm: 2.5 });
    assert.equal(res.standing.deskHeightCm, 123.4);
    assert.ok(res.kitchen.prepCounterIdealCm > 100);
  });

  it('converts feet/inches and cm accurately', () => {
    assert.equal(feetInchesToCm(5, 9), 175.3);
    assert.equal(cmToInches(74), 29.1);
    assert.equal(formatFeetInches(183), `6'0"`);
  });

  it('throws RangeError on out-of-bounds inputs', () => {
    assert.throws(() => calculateErgonomicHeights({ heightCm: 50 }), RangeError);
    assert.throws(() => calculateErgonomicHeights({ heightCm: 300 }), RangeError);
    assert.throws(() => calculateErgonomicHeights({ heightCm: 175, shoeCm: -1 }), RangeError);
  });

  it('formats a readable table and runs via CLI (--json)', () => {
    const res = calculateErgonomicHeights({ heightCm: 175 });
    const table = formatSpecTable(res, 'in');
    assert.match(table, /Chair seat height/);
    assert.match(table, /upwiseposture\.com\/tools\/ergonomic-height-calculator\.html/);

    const cliOut = execFileSync(process.execPath, [cliPath, '--ft', '5', '--in', '9', '--json'], {
      encoding: 'utf8',
    });
    const parsed = JSON.parse(cliOut);
    assert.equal(parsed.input.heightCm, 175.3);
    assert.equal(parsed.sitting.deskHeightIn, 28.3);
  });
});
