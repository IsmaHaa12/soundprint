function setup(canvas) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    const ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    ctx.font = '11px system-ui';
    return { ctx, width, height };
}
export function drawFR(canvas, curve, target, overlay) {
    const { ctx, width, height } = setup(canvas);
    const left = 42, right = width - 14, top = 16, bottom = height - 30;
    const values = [...curve, ...(overlay ? target : [])].map(point => point[1]);
    const min = Math.floor(Math.min(-10, ...values) / 5) * 5;
    const max = Math.ceil(Math.max(10, ...values) / 5) * 5;
    const x = hz => left + Math.log(hz / 20) / Math.log(800) * (right - left);
    const y = db => bottom - (db - min) / (max - min) * (bottom - top);
    ctx.strokeStyle = '#293247';
    ctx.fillStyle = '#9ca9bf';
    for (let db = min; db <= max; db += Math.max(5, Math.ceil((max - min) / 50) * 5)) {
        ctx.beginPath(); ctx.moveTo(left, y(db)); ctx.lineTo(right, y(db)); ctx.stroke();
        ctx.fillText(`${db}`, 4, y(db) + 4);
    }
    for (const hz of [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000]) {
        ctx.beginPath(); ctx.moveTo(x(hz), top); ctx.lineTo(x(hz), bottom); ctx.stroke();
        ctx.fillText(hz >= 1000 ? `${hz / 1000}k` : `${hz}`, x(hz) - 8, bottom + 18);
    }
    if (overlay) {
        ctx.fillStyle = '#fb8ca922';
        curve.forEach(([hz, db], i) => {
            if (i && Math.abs(db - target[i][1]) > 5) ctx.fillRect(x(curve[i - 1][0]), Math.min(y(db), y(target[i][1])), x(hz) - x(curve[i - 1][0]), Math.abs(y(db) - y(target[i][1])));
        });
    }
    function line(points, color) {
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath();
        points.forEach(([hz, db], i) => i ? ctx.lineTo(x(hz), y(db)) : ctx.moveTo(x(hz), y(db)));
        ctx.stroke();
    }
    if (overlay) line(target, '#b9a0ff');
    line(curve, '#64e5df');
    return pixel => 20 * 800 ** Math.max(0, Math.min(1, (pixel - left) / (right - left)));
}
export function drawRadar(canvas, values) {
    const { ctx, width, height } = setup(canvas);
    const labels = ['Sub-bass', 'Punch', 'Vocal', 'Brightness', 'Air', 'Warmth'];
    const radius = Math.min(width / 2 - 62, height / 2 - 28);
    const point = (i, value) => [width / 2 + Math.cos(i * Math.PI / 3 - Math.PI / 2) * radius * value, height / 2 + Math.sin(i * Math.PI / 3 - Math.PI / 2) * radius * value];
    function polygon(data) {
        ctx.beginPath();
        data.forEach((value, i) => { const [x, y] = point(i, value); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
        ctx.closePath();
    }
    ctx.strokeStyle = '#344057';
    for (const level of [.25, .5, .75, 1]) { polygon(Array(6).fill(level)); ctx.stroke(); }
    ctx.fillStyle = '#9ca9bf'; ctx.textAlign = 'center';
    labels.forEach((label, i) => { const [x, y] = point(i, 1.18); ctx.fillText(label, x, y + 4); });
    polygon(values.map(value => value / 100));
    ctx.fillStyle = '#64e5df33'; ctx.fill(); ctx.strokeStyle = '#64e5df'; ctx.lineWidth = 2; ctx.stroke();
}
