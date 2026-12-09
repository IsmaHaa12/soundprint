// All calculations operate on dB values, not linear acoustic energy.
export function parseFR(text) {
    const groups = new Map();
    for (const line of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
        const fields = line.trim().split(/[,;\s]+/);
        if (fields.length < 2 || !fields[0] || !fields[1]) continue;
        const frequency = Number(fields[0]);
        const db = Number(fields[1]);
        if (!Number.isFinite(frequency) || frequency <= 0 || !Number.isFinite(db)) continue;
        const values = groups.get(frequency) || [];
        values.push(db);
        groups.set(frequency, values);
    }
    const points = [...groups].map(([hz, values]) => [hz, mean(values)]).sort((a, b) => a[0] - b[0]);
    if (points.length < 2 || points[0][0] > 20 || points.at(-1)[0] < 16000) {
        throw new Error('Data harus mencakup 20–16000 Hz dengan minimal dua titik. Gunakan angka desimal bertitik.');
    }
    return points;
}
export function mean(values) {
    return values.reduce((sum, value) => sum + value, 0) / values.length;
}
export function interpolate(points, hz) {
    if (hz < points[0][0] || hz > points.at(-1)[0]) return NaN;
    let low = 0;
    let high = points.length - 1;
    while (high - low > 1) {
        const middle = Math.floor((low + high) / 2);
        if (points[middle][0] <= hz) low = middle;
        else high = middle;
    }
    const [f1, y1] = points[low];
    const [f2, y2] = points[high];
    const fraction = Math.log(hz / f1) / Math.log(f2 / f1);
    return y1 + fraction * (y2 - y1);
}
export function normalize(points, mode = '1k') {
    const reference = mode === 'mid'
        ? mean(Array.from({ length: 49 }, (_, i) => interpolate(points, 300 * (1000 / 300) ** (i / 48))))
        : interpolate(points, 1000);
    return points.map(([hz, db]) => [hz, db - reference]);
}
export function resample(points, maximum = 16000) {
    const grid = [];
    for (let i = 0; 20 * 2 ** (i / 48) < maximum; i++) {
        const hz = 20 * 2 ** (i / 48);
        grid.push([hz, interpolate(points, hz)]);
    }
    grid.push([maximum, interpolate(points, maximum)]);
    return grid;
}
