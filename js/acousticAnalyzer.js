import { mean } from './csvParser.js';

export const ZONES = [
    ['Sub-bass', 20, 60],
    ['Mid-bass', 60, 250],
    ['Lower mids', 250, 800],
    ['Upper mids', 1500, 4000],
    ['Presence', 5000, 8000],
    ['Air', 10000, 16000]
];
const clamp = value => Math.max(0, Math.min(100, value));
export function analyze(curve, target) {
    const delta = curve.map(([hz, db], i) => [hz, db - target[i][1]]);
    const zones = ZONES.map(([name, low, high]) => ({
        name,
        db: mean(delta.filter(([hz]) => hz >= low && hz <= high).map(([, db]) => db))
    }));
    const [sub, bass, low, upper, presence, air] = zones.map(zone => zone.db);
    const scores = [
        ['Basshead', clamp(35 + 7 * (sub + bass) / 2)],
        ['Warm V-shape', clamp(35 + 4 * (bass + presence - low))],
        ['Vocal-forward / Bright', clamp(35 + 6 * (upper - bass / 2))],
        ['Dark / Relaxed', clamp(35 - 5 * (presence + air) / 2)],
        ['Target-like', clamp(100 - 12 * Math.sqrt(mean(delta.map(([, db]) => db ** 2))))]
    ].sort((a, b) => b[1] - a[1]);
    const radar = [sub, bass, upper, presence, air, low].map(db => clamp(50 + db * 5));
    const summary = zones.map(({ name, db }) => `${name}: ${db > 2 ? 'lebih menonjol' : db < -2 ? 'lebih rendah' : 'mendekati target'}`).join('; ');
    return { zones, scores, radar, label: scores[0][0], summary: summary + '.' };
}
