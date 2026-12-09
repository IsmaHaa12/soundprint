import { mean, normalize, resample } from './csvParser.js';

export function distance(a, b, metric) {
    const x = a.map(point => point[1]);
    const y = b.map(point => point[1]);
    if (metric === 'cosine') {
        const dot = x.reduce((sum, value, i) => sum + value * y[i], 0);
        const norm = Math.hypot(...x) * Math.hypot(...y);
        return norm ? Math.max(-1, Math.min(1, dot / norm)) : null;
    }
    return Math.sqrt(mean(x.map((value, i) => (value - y[i]) ** 2)));
}
export function match(curve, database, options) {
    return database.filter(item => item.price <= options.price &&
        (options.driver === 'all' || item.driver === options.driver) && item.id !== options.exclude)
        .map(item => ({ ...item, score: distance(curve, resample(normalize(item.points, options.norm)), options.metric) }))
        .filter(item => item.score !== null)
        .sort((a, b) => options.metric === 'cosine' ? b.score - a.score : a.score - b.score);
}
