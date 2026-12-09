import assert from 'node:assert/strict';
import { parseFR, normalize, resample, interpolate } from './js/csvParser.js';
import { analyze } from './js/acousticAnalyzer.js';
import { distance } from './js/matchmaker.js';

const raw = parseFR('Hz,dB\n20,5\n1000,2\n16000,-3');
const curve = resample(normalize(raw));
assert.equal(interpolate(normalize(raw), 1000), 0);
assert.equal(distance(curve, curve, 'rmse'), 0);
assert.ok(Math.abs(distance(curve, curve, 'cosine') - 1) < 1e-10);
assert.equal(analyze(curve, curve).label, 'Target-like');
assert.throws(() => parseFR('1000,2\n2000,3'));
assert.ok(curve.every(point => Number.isFinite(point[1])));
console.log('All algorithm smoke tests passed.');
