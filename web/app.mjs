import {startRace} from './race.mjs';
import {initRotation} from './rotation.mjs';
import {
  $,
  el,
  button,
  options,
  read,
  params,
  ready,
  fail,
  link,
} from './common.mjs';
import { clean, derive, receipt, atExtreme } from './model.mjs';
const gold = '#ffcf65',
  aqua = '#65e4dc',
  white = '#f4fbff',
  ink = '#062e43';
const line = (x, y, X, Y, c, w = 2) =>
  `<path d="M${x} ${y}L${X} ${Y}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const txt = (x, y, s, c = white, anchor = 'start', size = 19) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${c}" font-size="${size}">${s}</text>`;
const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
function graphic(kind, v, k, x) {
  if (kind === 'water') {
    const y = (t) => 244 - t * 43,
      h = y(v);
    return (
      '<circle cx="390" cy="48" r="25" fill="#f6dfb4"/><path d="M0 126L90 77 147 110 240 74 360 114 480 83V305H0Z" fill="#244c5f"/>' +
      `<path d="M0 ${h}H480V305H0Z" fill="#116782"/>` +
      seq(
        3,
        (i) =>
          `<path d="M0 ${h + i * 16}q15 -6 30 0t30 0${'t30 0'.repeat(14)}" fill="none" stroke="#77dedd" opacity="${1 - i * 0.33}"/>`,
      ) +
      `<g transform="translate(295 ${h})"><path d="M-56 -21H57L38 0H-36Z" fill="#fc8661"/><path d="M-25 -23v-28h39l13 28Z" fill="#fff5d8"/><path d="M-16 -44h23v13h-23Z" fill="${ink}"/><path d="M-6 -50v-24" stroke="#fff5d8" stroke-width="3"/></g>` +
      '<rect x="80" y="20" width="48" height="276" rx="3" fill="#f6f4df"/>' +
      seq(26, (i) => {
        let t = i / 5 - 1;
        return (
          line(128, y(t), i % 5 ? 116 : 98, y(t), ink) +
          (i % 5 ? '' : txt(66, y(t) + 6, t + ' m', white, 'end'))
        );
      }) +
      line(128, 244, 480, 244, white) +
      txt(470, 266, 'Chart zero', white, 'end', 17) +
      line(80, y(k), 480, y(k), gold, 4) +
      txt(145, 21, 'Gold zero ' + k + ' m', gold) +
      line(128, h, 215, h, aqua, 4) +
      `<circle cx="128" cy="${h}" r="6" fill="${aqua}" stroke="${ink}"/>` +
      txt(146, 49, 'Water ' + v.toFixed(3) + ' m', aqua)
    );
  }
  if (kind === 'air') {
    const y = (t) => 255 - t * 90;
    return (
      '<g fill="#e8f7ff"><path d="M39 84l72-46 72 46Z"/><rect x="52" y="87" width="118" height="101" rx="3"/><path d="M62 185h10v71H62zm87 0h10v71h-10z"/></g>' +
      seq(9, (i) => line(62, 98 + i * 10, 159, 98 + i * 10, ink, 4)) +
      line(15, 257, 201, 257, aqua) +
      txt(110, 291, 'Air screen', white, 'middle') +
      '<rect x="245" y="17" width="31" height="245" rx="15" fill="#fbf9f0"/><circle cx="260" cy="262" r="29" fill="#fbf9f0"/><circle cx="260" cy="262" r="19" fill="#de533a"/>' +
      line(260, 260, 260, y(v), '#de533a', 14) +
      seq(
        21,
        (i) =>
          line(281, y(i / 10), i % 5 ? 292 : 309, y(i / 10), white) +
          (i % 5
            ? ''
            : txt(315, y(i / 10) + 6, (i / 10).toFixed(1), white, 'start', 16)),
      ) +
      line(205, y(v), 244, y(v), aqua, 4) +
      line(368, y(x), 459, y(x), gold, 4) +
      txt(466, 33, '°C', white, 'end') +
      txt(466, 291, 'Rounded', gold, 'end')
    );
  }
  const pos = (t) => 240 + t * 14;
  return (
    txt(20, 29, 'Clock readings at one instant') +
    seq(
      31,
      (i) =>
        line(pos(i - 15), 45, pos(i - 15), i % 5 ? 54 : 65, white) +
        (i % 5 ? '' : txt(pos(i - 15), 85, i - 15, white, 'middle', 15)),
    ) +
    line(240, 90, 240, 272, '#7294a4', 1) +
    [
      [0, 'UTC reference', white],
      [-v, 'NRC central value', aqua],
      [-x, 'With your shift', gold],
    ]
      .map(([d, name, c], i) => {
        let y = 124 + i * 63;
        return (
          line(30, y, 450, y, '#7897a4', 1) +
          txt(22, y - 12, name, c, 'start', 17) +
          txt(458, y - 12, d + ' ns', c, 'end', 17) +
          (i ? line(pos(d - 2.9), y, pos(d + 2.9), y, c, 7) : '') +
          `<circle cx="${pos(d)}" cy="${y}" r="7" fill="${c}" stroke="${ink}" stroke-width="2"/>`
        );
      })
      .join('') +
    txt(240, 291, 'Behind ←   UTC   → Ahead', white, 'middle', 16)
  );
}
const lessons = {
  water: [
    'Tide gauge',
    'A gauge tracks water height against a stable local reference. Each harbour has its own chart datum.',
    'The Canadian Hydrographic Service publishes time-stamped observations in the wlo series, including quality and review fields.',
    'Subtract your proposed reference height from the observation. A negative value puts the surface below that reference.',
    'The boat follows the observation. The gold line marks your chosen zero.',
    'A change of reference alone cannot establish water depth. These historical examples are unsuitable for navigation.',
  ],
  air: [
    'Air thermometer',
    'A weather station measures air temperature in a ventilated shelter that limits direct solar heating. The drawing illustrates the principle.',
    'Environment and Climate Change Canada publishes the hourly air temperature in TEMP. Expand the source row to see the station ID, local time, UTC and flags.',
    'Round only the displayed result. Extra decimal places cannot recover detail the station never published.',
    'The liquid column represents the published temperature. The gold mark shows the rounded display.',
    'Rounding error is only one source of uncertainty. This record does not identify a thermometer model or a complete uncertainty budget.',
  ],
  clock: [
    'Atomic time comparison',
    'The National Research Council maintains Canada’s realization of coordinated universal time, UTC(NRC), using atomic clocks.',
    'BIPM compares participating time scales and publishes differences every five days in Circular T. A negative UTC minus NRC value puts NRC ahead.',
    'Try adding a shift to the NRC reading. The difference decreases by that shift. The thick lines span the listed combined uncertainty of ±2.9 ns around each NRC value.',
    'One nanosecond is a billionth of a second. The bottom marker is a thought experiment.',
    'Circular T notes a real +3.5 ns step in UTC(NRC) at MJD 61343.86. It is already reflected in the published comparison. Do not add it again.',
  ],
};
async function main() {
  const [all, cfg] = await Promise.all([read('readings'), read('settings')]);
  let e, idx, k;
  let record;
  const getRecord=()=>record??=(read('rotation').catch(err=>{record=null;throw err;}));
  const rotation = initRotation(getRecord);
  function showRotation(on,pair) {
    $('desk').hidden = $('explain').hidden = on;
    $('rotation').hidden = !on;
    if(on) {
      for (const b of $('tabs').children) b.setAttribute('aria-pressed', String(b.dataset.kind === 'rotation'));
      return rotation.show(pair);
    }
  }
  const first =
    all.find((r) => r.id === params.get('series')) ||
    all.find((r) => r.id === cfg.first) ||
    all[0];
  function setup(id, initial = false) {
    showRotation(false);
    e = all.find((r) => r.id === id);
    const spec = cfg.lessons[e.kind],
      l = lessons[e.kind];
    options(
      $('place'),
      all.filter((r) => r.kind === e.kind).map((r) => [r.id, r.place]),
      id,
    );
    $('place').disabled = $('place').options.length === 1;
    for (const b of $('tabs').children)
      b.setAttribute('aria-pressed', String(b.dataset.kind === e.kind));
    Object.assign($('setting'), {
      min: spec.min,
      max: spec.max,
      step: spec.step,
      value:
        initial && params.has('setting') ? params.get('setting') : spec.start,
    });
    Object.assign($('date'), {
      max: e.rows.length - 1,
      value: initial && params.has('i') ? params.get('i') : spec.index,
    });
    $('instrument').textContent = l[0];
    $('caption').textContent = l[4];
    $('steps').replaceChildren(...l.slice(1, 4).map((s) => el('li', s)));
    $('caution').textContent = l[5];
    $('raw').href = e.url;
    $('about').href = e.about;
    $('chartTitle').textContent =
      e.place + ' · ' + e.field + ' (' + e.unit + ')';
    draw();
  }
  function draw() {
    idx = +$('date').value;
    k = +$('setting').value;
    const r = e.rows[idx],
      d = derive(e, r, k),
      v = r.value;
    const knob =
      e.kind === 'water'
        ? 'New zero relative to chart datum · ' + k + ' m'
        : e.kind === 'air'
          ? 'Display precision · ' + (k ? 'tenths' : 'whole degrees')
          : 'Add to the NRC clock · ' + k + ' ns';
    $('knob').textContent = knob;
    $('setting').setAttribute('aria-valuetext', knob);
    $('stamp').textContent =
      r.time.replace('T', ' ').replace('Z', ' UTC') +
      (e.kind === 'air' ? ' · Local ' + r.row.LOCAL_DATE : '');
    $('original').textContent = e.field + ' = ' + v + ' ' + e.unit;
    $('date').setAttribute(
      'aria-valuetext',
      $('stamp').textContent + ' · ' + $('original').textContent,
    );
    $('derived').textContent = d.display;
    $('formula').textContent = d.calculation;
    $('diagram').innerHTML = graphic(e.kind, v, k, d.result);
    $('json').textContent = JSON.stringify(receipt(e, r, k), null, 2);
    const vals = e.rows.map((r) => r.value),
      low = Math.min(...vals),
      high = Math.max(...vals),
      x = (i) => 58 + (640 * i) / (vals.length - 1),
      y = (v) => 112 - (89 * (v - low)) / (high - low || 1);
    $('trace').innerHTML =
      line(58, 23, 698, 23, '#b7ced8', 1) +
      line(58, 112, 698, 112, '#b7ced8', 1) +
      txt(49, 29, high, ink, 'end', 15) +
      txt(49, 117, low, ink, 'end', 15) +
      line(x(idx), 8, x(idx), 120, ink, 1) +
      seq(
        vals.length,
        (i) =>
          `<circle cx="${x(i)}" cy="${y(vals[i])}" r="${i === idx ? 10 : 5}" fill="${i === idx ? gold : ink}" stroke="${ink}" stroke-width="2"/>`,
      ) +
      txt(
        58,
        140,
        e.rows[0].time.slice(0, 16).replace('T', ' '),
        ink,
        'start',
        15,
      ) +
      txt(
        698,
        140,
        e.rows.at(-1).time.slice(0, 16).replace('T', ' '),
        ink,
        'end',
        15,
      );
    $('previous').disabled = idx === 0;
    $('following').disabled = idx === vals.length - 1;
    const bound = v === low ? 'Lowest' : v === high ? 'Highest' : '';
    const ties = bound && vals.filter(value => value === v).length;
    $('position').textContent = 'Reading ' + (idx + 1) + ' of ' + vals.length +
      ' · ' + v + ' ' + e.unit + ' · ' + r.time.slice(0, 16).replace('T', ' ') + ' UTC' +
      (bound ? ' · ' + bound + ' in this series' : '') +
      (ties > 1 ? ' (' + ties + ' tied). Press ' + bound + ' again for the next one.' : '');
    $('limits').textContent =
      vals.length +
      ' observations · Times in UTC · ' +
      (e.kind === 'clock' ? 'Five-day intervals' : 'Hourly') +
      ' · Range ' +
      low +
      ' to ' +
      high +
      ' ' +
      e.unit;
  }
  for (const [kind, s] of Object.entries(cfg.lessons)) {
    const b = button(s.label, () => setup(all.find((r) => r.kind === kind).id));
    b.dataset.kind = kind;
    $('tabs').append(b);
  }
  for (const [id, step] of [['previous', -1], ['following', 1], ['lowest', 0], ['highest', 0]]) {
    $(id).onclick = () => {
      $('date').value = step ? idx + step :
        atExtreme(e.rows.map(row => row.value), idx, id === 'highest');
      draw();
    };
  }
  $('date').oninput = $('setting').oninput = draw;
  $('place').onchange = () => setup($('place').value);
  $('reset').onclick = () => setup(e.id);
  function inspect(ev) {
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(
      $('trace').getScreenCTM().inverse(),
    );
    const i = Math.round(((p.x - 58) / 640) * (e.rows.length - 1));
    $('date').value = i;
    if (+$('date').value !== idx) draw();
  }
  $('trace').onpointermove = $('trace').onpointerdown = inspect;
  $('save').onclick = () => {
    const u = URL.createObjectURL(
        new Blob([$('json').textContent + '\n'], { type: 'application/json' }),
      ),
      a = link('', u);
    a.download = 'measured-' + e.id + '-' + idx + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 2000);
  };
  const rotate = button('Earth rotation', () => showRotation(true));
  rotate.dataset.kind = 'rotation';
  $('tabs').append(rotate);
  setup(first.id, true);
  if(params.get('series')==='rotation') showRotation(true);
  getRecord().then(data=>startRace(data,cfg,async pair=>{
    await showRotation(true,pair);
    $('rot-date').focus({preventScroll:true});
    $('rotation').scrollIntoView({block:'start'});
  }, rotation.state)).catch(()=>{
    $('start-spin').parentNode.hidden=true;
    if(params.has('spin'))showRotation(true);
  });
  ready(() => !$('rotation').hidden ? rotation.state() : ({ series: e.id, i: idx, setting: k }));
}
main().catch(fail);
