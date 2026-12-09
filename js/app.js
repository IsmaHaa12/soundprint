import { parseFR, normalize, resample, interpolate } from './csvParser.js';
import { analyze } from './acousticAnalyzer.js';
import { match } from './matchmaker.js';
import { drawFR, drawRadar } from './visualizer.js';

const $ = id => document.getElementById(id);
const [database, targets] = await Promise.all([
    fetch('data/iem_database.json').then(response => response.json()),
    fetch('data/targets.json').then(response => response.json())
]);
let raw = database[0].points;
let source = database[0].name;
let selectedId = database[0].id;
let result;
let pixelToHz;
let curve;
function options(select, items) {
    for (const item of items) select.add(new Option(item.name, item.id));
}
options($('demo'), database);
options($('target'), targets);
function row(parent, title, value, className = 'zone') {
    const element = document.createElement('div');
    element.className = className;
    const name = document.createElement('span');
    const score = document.createElement('strong');
    name.textContent = title;
    score.textContent = value;
    element.append(name, score);
    parent.append(element);
}
function update() {
    const norm = $('norm').value;
    curve = resample(normalize(raw, norm));
    const reference = targets.find(item => item.id === $('target').value);
    const target = resample(normalize(reference.points, norm));
    result = analyze(curve, target);
    $('source').textContent = source;
    $('classification').textContent = result.label;
    $('summary').textContent = result.summary;
    $('zones').replaceChildren();
    result.zones.forEach(zone => row($('zones'), zone.name, `${zone.db.toFixed(2)} dB`));
    $('scores').replaceChildren();
    result.scores.forEach(([name, score]) => row($('scores'), name, `${score.toFixed(0)}/100`));
    pixelToHz = drawFR($('fr'), curve, target, $('overlay').checked);
    drawRadar($('radar'), result.radar);
    const metric = $('metric').value;
    const matches = match(curve, database, { norm, metric, price: Number($('price').value), driver: $('driver').value, exclude: selectedId });
    $('results').replaceChildren();
    matches.slice(0, 10).forEach(item => row($('results'), `${item.name} · ${item.driver} · $${item.price} (demo)`, metric === 'cosine' ? item.score.toFixed(4) : `${item.score.toFixed(2)} dB`, 'result'));
    if (!matches.length) $('results').textContent = 'Tidak ada profil yang memenuhi filter.';
    result = { ...result, source, target: reference.name, normalization: norm, metric, matches: matches.map(({ name, score }) => ({ name, score })) };
}
$('upload').addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;
    try {
        raw = parseFR(await file.text());
        source = file.name;
        selectedId = null;
        $('demo').selectedIndex = -1;
        $('status').textContent = `${raw.length} titik berhasil dibaca.`;
        update();
    } catch (error) { $('status').textContent = error.message; }
});
$('demo').addEventListener('change', () => {
    const item = database.find(item => item.id === $('demo').value);
    raw = item.points;
    source = item.name;
    selectedId = item.id;
    $('status').textContent = 'Profil sintetis aktif.';
    update();
});
for (const id of ['norm', 'target', 'overlay', 'price', 'driver', 'metric']) $(id).addEventListener('input', update);
$('fr').addEventListener('pointermove', event => {
    const hz = pixelToHz(event.clientX - $('fr').getBoundingClientRect().left);
    $('cursor').textContent = `${hz.toFixed(0)} Hz · ${interpolate(curve, hz).toFixed(2)} dB relatif`;
});
$('export').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'soundprint-analysis.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
});
window.addEventListener('resize', update);
update();
