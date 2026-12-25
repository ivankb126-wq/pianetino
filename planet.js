// The planet and the creature, drawn in code. It only draws what the rules have counted.
(function (root) {
  'use strict';
  const R = root.Rules;
  // ---------- What grows, from what, and where on the globe ----------
  const THINGS = [
    ['house', 'House', 'home', 'home jobs', -27], ['lake', 'Lake', 'drop', 'drinking water', 30], ['tree', 'Reading tree', 'book', 'reading', 76], ['piazza', 'Little Italy', 'chat', 'Italian', 115],
    ['mill', 'Mill', 'plate', 'cooking', 155], ['peak', 'Mountain', 'weight', 'workouts', 193], ['wild', 'Wild garden', 'leaf', 'tasks you add yourself', 219], ['veg', 'Kitchen garden', 'pan', 'the kitchen reset', 264],
  ];

  // ---------- Drawing ----------
  const el = (n, a, inner = '') => `<${n} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}>${inner}</${n}>`;
  const circ = (cx, cy, r, fill, more = {}) => el('circle', { cx, cy, r, fill, ...more });
  const box = (x, y, width, height, fill, more = {}) => el('rect', { x, y, width, height, fill, ...more });
  const shape = (d, fill, more = {}) => el('path', { d, fill, ...more });
  const line2 = (d, stroke, w = 1, more = {}) => el('path', { d, fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const daisy = (x = 0, h = 5, c = '#ffffff') => line2(`M${x} 1V${-h}`, '#3f8a45', .9) + [0, 72, 144, 216, 288].map((a) => circ((x + 1.7 * Math.sin(a * Math.PI / 180)).toFixed(2), (-h - 1.7 * Math.cos(a * Math.PI / 180)).toFixed(2), 1.25, c)).join('') + circ(x, -h, 1.1, '#f2c64e');
  const cypress = (x, h) => box(x - .6, -3, 1.2, 4, '#6b4a2b') + shape(`M${x} ${-h}C${x + 4} ${-h * .6} ${x + 3.4} -4 ${x} -2C${x - 3.4} -4 ${x - 4} ${-h * .6} ${x} ${-h}z`, '#2f7a4d');

  const DRAW = {
    house(s) {
      if (s === 1) return shape('M-10 1 0-15 10 1z', '#f2c64e') + shape('M-3 1 0-9 3 1z', '#7a4d17');
      const w = 7 + Math.min(s, 5), h = s >= 5 ? 21 : 11, win = (x, y) => box(x, y, 4, 4, '#ffd75e', { rx: .6 });
      return (s >= 6 ? box(w - 1, -30, 8, 31, '#f3dcb8') + shape(`M${w - 2.5} -30h11l-5.500 -9z`, '#c44a35') + win(w + 1, -25) : '')
        + (s >= 4 ? box(w - 7, -h - 11, 3.500, 9, '#a5674a') + [0, 1, 2].map((i) => circ(w - 5, -h - 13, 1.700, '#ffffff', { class: 'smoke', style: `animation-delay:${i * -1.1}s` })).join('') : '')
        + box(-w, -h, w * 2, h + 1, '#fff1d6') + shape(`M${-w - 3} ${-h}H${w + 3}L${w - 3} ${-h - 8}H${-w + 3}z`, '#d9573f')
        + box(-2, -7, 4.500, 8, '#8a5a3a', { rx: .6 }) + (s >= 3 ? win(-w + 2, -7) + win(w - 6, -7) : '') + (s >= 5 ? win(-w + 2, -17) + win(-2, -17) + win(w - 6, -17) : '');
    },
    tree(s) {
      const h = 6 + s * 3.500, r = 3.500 + s * 1.500;
      return (s >= 4 ? box(8, -4, 9, 1.200, '#b77b4a') + box(9, -3, 1, 4, '#8a5a3a') + box(15, -3, 1, 4, '#8a5a3a') : '') + box(-1.2 - s * .15, -h, 2.400 + s * .3, h + 1, '#7a4f2e')
        + circ(-r * .7, -h - r * .3, r * .8, '#3f9a55') + circ(r * .7, -h - r * .3, r * .8, '#3f9a55') + circ(0, -h - r, r, '#56b866')
        + (s >= 3 ? [[-.8, -.2], [.7, -.5], [0, -1.3], [.2, -.1]].map(([x, y]) => circ(r * x, -h + r * y, 1.300, '#ff7a59')).join('') : '')
        + (s >= 6 ? box(-5, -h - 1, 10, 7, '#c98c56') + shape(`M-7 ${-h - 1}h14l-7 -5z`, '#8a5a3a') + box(-1.5, -h + 1, 3, 3, '#ffd75e') : '');
    },
    piazza(s) {
      return (s >= 4 ? box(-4, -12, 20, 13, '#f0b98a') + shape('M-5 -12h22v-2.500h-22z', '#c9653f') + [-1, 5, 11].map((x) => shape(`M${x} 1v-6a2 2 0 0 1 4 0v6z`, '#8a4a35')).join('') : '')
        + (s >= 3 ? `<g transform="rotate(5)">${[0, 1, 2, 3].map((i) => box(-13, -7 - i * 6.500, 8, 6, i % 2 ? '#fff6e6' : '#f1e2c8')).join('')}${shape('M-14 -26.500h10l-5 -6z', '#c9653f')}${circ(-9, -23, 1.400, '#8a4a35')}</g>` : '')
        + cypress(s >= 3 ? -17 : -4, 12 + s * 1.500) + (s >= 2 ? cypress(s >= 4 ? 19 : 4, 10 + s * 1.500) : '')
        + (s >= 5 ? [0, 1, 2, 3, 4, 5].map((i) => shape(`M${-4 + i * 3.400} -16l1.600 3.200 1.600 -3.200z`, ['#3f9a55', '#ffffff', '#e2503f'][i % 3])).join('') : '') + (s >= 6 ? circ(6, -21, 3.500, '#f2c64e') : '');
    },
    mill(s) {
      if (s < 3) return line2('M-4 0 4-2M4 0-4-2', '#8a5a3a', 1.800) + shape('M0-9c3 3 3.500 5 2.500 7h-5c-1-2-.5-4 2.500-7z', '#ff9a3c', { class: 'flame' }) + (s === 2 ? shape('M-5 -13h10v3a4 4 0 0 1-4 3h-2a4 4 0 0 1-4-3z', '#51606a') + line2('M-8 1 0-18 8 1', '#6b4a2b', 1) : '');
      const h = 12 + s * 2.500, b = 7 + s * 1.300;
      return shape(`M-6 1 -4 ${-h}H4L6 1z`, '#fbeedb') + shape(`M-5 ${-h}h10l-5 -6z`, '#b0563c') + box(-1.8, -5, 3.600, 6, '#8a5a3a') + `<g transform="translate(0 ${-h + 1})"><g class="blades">${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a})">${box(-.5, -b, 1, b, '#7a4f2e')}${box(.3, -b, 3.200, b * .7, '#ffffff')}</g>`).join('')}</g>${circ(0, 0, 1.300, '#7a4f2e')}</g>` + (s >= 5 ? [-13, -10, 10, 13].map((x) => line2(`M${x} 1v-7`, '#f2c64e', 1.600)).join('') : '');
    },
    peak(s) {
      const h = 9 + s * 6, hill = (x, k, c) => { const H = h * k, w = H * .62 + 5; return shape(`M${x - w} 3 ${x} ${-H} ${x + w} 3z`, c) + (s >= 3 ? shape(`M${x} ${-H} ${x + w * .3} ${-H * .69} ${x + w * .08} ${-H * .78} ${x - w * .1} ${-H * .67} ${x - w * .3} ${-H * .69}z`, '#ffffff') : ''); };
      return (s >= 2 ? hill(-12, .62, '#7d8a96') : '') + (s >= 4 ? hill(14, .7, '#73808c') : '') + hill(0, 1, '#919faa') + (s >= 5 ? line2(`M0 ${-h}v-8`, '#ffffff', 1) + shape(`M0 ${-h - 8}l7 2.500 -7 2.500z`, '#ff5a4f') : '');
    },
    wild(s) { return Array.from({ length: s * 2 + 1 }, (_, i) => daisy((i - s) * 3.200, 4 + (i * 7) % 5 + s * .4, ['#ff9ec4', '#c7a6ff', '#ffb870'][i % 3])).join(''); },
    veg(s) {
      const n = s + 2, at = (i) => (i - (n - 1) / 2) * 4.600, w = n * 2.300 + 2;
      return Array.from({ length: n }, (_, i) => (i % 2 && s >= 3 ? circ(at(i), -1.6, 2.500, '#ff9a3c') + line2(`M${at(i)} -4v-1.500`, '#3f8a45', 1) : line2(`M${at(i)} 1v-5`, '#3f8a45', 1) + circ(at(i) - 1.300, -4, 1.700, '#7fce62') + circ(at(i) + 1.300, -5, 1.700, '#7fce62'))).join('')
        + (s >= 4 ? line2(`M${-w} -3H${w}`, '#f3dcb8', 1) + Array.from({ length: n + 1 }, (_, i) => box(-w + i * 4.400, -5, 1.200, 6, '#f3dcb8')).join('') : '')
        + (s >= 5 ? line2('M0 1v-16M-5-10H5', '#8a5a3a', 1.300) + circ(0, -15, 3, '#f3dcb8') + shape('M-4.500 -17h9l-3 -4.500h-3z', '#c9653f') : '');
    },
    tv: () => box(-9, -13, 18, 11, '#1b2226', { rx: 1.500 }) + box(-7.5, -11.500, 15, 8, '#5cc4e8', { rx: .8 }) + shape('M-4 -4 0-9 4-4z', '#f2c64e') + box(-1, -2, 2, 3, '#1b2226') + box(11, -3, 6, 4, '#ffffff', { rx: 1 }),
    scope: () => line2('M0-8-4 1M0-8 4 1M0-8V1', '#d9c7a4', 1.200) + `<g transform="rotate(-35 0 -9)">${box(-7, -11, 14, 4.500, '#e8edf0', { rx: 1 })}${box(5, -11.700, 3, 6, '#c47a45', { rx: 1 })}</g>`,
    balloon: () => `<g class="bob">${line2('M-5-9-2 0M5-9 2 0', '#f3dcb8', .7)}${circ(0, -16, 10, '#ff7a59')}${shape('M-4 -25.200a10 10 0 0 0 0 18.400 20 20 0 0 1 0-18.400zM4 -25.200a10 10 0 0 1 0 18.400 20 20 0 0 0 0-18.400z', '#ffe3a0')}${box(-3, 0, 6, 4.500, '#a5674a', { rx: 1 })}</g>`,
  };

  // ---------- For points ----------
  Object.assign(DRAW, {
    snowman: () => circ(0, -4, 5, '#ffffff') + circ(0, -11.5, 3.6, '#ffffff') + circ(0, -17, 2.7, '#ffffff') + circ(-.9, -17.6, .5, '#1b2226') + circ(.9, -17.6, .5, '#1b2226') + shape('M0-16.9l3.4.7-3.4.5z', '#ff9a3c') + box(-3, -21, 6, 1.2, '#1b2226') + box(-1.9, -24, 3.8, 3.2, '#1b2226') + line2('M-3.4-11.5-7-14.500M3.4-11.500 7-14.500', '#7a4f2e', .8),
    vespa: () => circ(-6, -2, 3, '#1b2226') + circ(6, -2, 3, '#1b2226') + circ(-6, -2, 1.2, '#d9e2e6') + circ(6, -2, 1.2, '#d9e2e6') + shape('M-10-4C-10-9-4-10-1-8l1 3h3l2-8h2l2 9H9L6-4 3-3h-5l-2-1z', '#e2503f') + box(-8, -11, 7, 1.8, '#5a3420', { rx: .9 }) + line2('M5.500-13.500 9-14.500', '#1b2226', 1.2) + circ(7.300, -11, 1.100, '#ffe9a0'),
    oven: () => shape('M-9 1v-5a9 9 0 0 1 18 0v5z', '#c9653f') + shape('M-4 1v-4a4 4 0 0 1 8 0v4z', '#3a1a10') + shape('M0-4.500c2 2 2 3.500 1.400 5h-2.800c-.6-1.500-.6-3 1.400-5z', '#ff9a3c', { class: 'flame' }) + box(3, -17, 3, 6, '#a04c2f') + [0, 1].map((i) => circ(4.5, -19, 1.6, '#ffffff', { class: 'smoke', style: `animation-delay:${i * -1.6}s` })).join(''),
    hall: () => box(-12, -2, 24, 3, '#e8edf0') + [-10, -4.500, 1.500, 7].map((x) => box(x, -13, 3, 11, '#ffffff')).join('') + box(-12, -15, 24, 2.2, '#e8edf0') + shape('M-13-15h26L0-22z', '#ffffff') + shape('M-2.500-20.500h5v1.500a2.500 2.500 0 0 1-5 0zM-.500-17h1v1.200h-1z', '#efbf3f'),
    rocket: () => `<g class="bob"><g transform="rotate(24)">${shape('M0-24c5 5 5 12 3.500 17h-7C-5-12-5-19 0-24z', '#ffffff') + shape('M0-24c2 2 3.200 4.200 3.900 6.500h-7.800C-3.200-19.800-2-22 0-24z', '#e2503f') + circ(0, -14, 1.900, '#5cc4e8') + shape('M-3.500-10-7-5l3.500-1zM3.500-10 7-5 3.500-6z', '#e2503f') + shape('M-2-6.500h4L0 1z', '#ff9a3c', { class: 'flame' })}</g></g>`,
    lights: (s = 3) => { const w = 7 + Math.min(s, 5), h = s >= 5 ? 21 : 11; return line2(`M${-w - 3} ${-h}Q${-w / 2} ${-h + 5} 0 ${-h}T${w + 3} ${-h}`, '#1b2226', .5) + [-1, -.7, -.35, 0, .35, .7, 1].map((k, i) => circ((w + 2.500) * k, -h + (i % 2 ? 2 : .6), 1.200, ['#ffd75e', '#ff7a59', '#5cc4e8', '#7fce62'][i % 4], { class: 'z', style: `animation-delay:${-.3 * i}s` })).join(''); },
    cap: () => shape('M-8-3a8 8 0 0 1 16 0z', '#3b82f6') + shape('M5-4.200c4-.3 7 .4 8 2.200H4z', '#2458b8') + circ(0, -11, 1.100, '#2458b8'),
    cape: () => shape('M-5-20h10l6 21q-11 4-22 0z', '#8d3fd1') + shape('M-5-20h10l1 3.500q-6 2-12 0z', '#f2c64e'),
    ring: () => el('ellipse', { cx: 0, cy: -10, rx: 14, ry: 4, fill: 'none', stroke: '#f2c64e', 'stroke-width': 2, transform: 'rotate(-18 0 -10)' }) + circ(0, -10, 7, '#7fce62') + line2('M-13.300-5.900A14 4 -18 0 0 13.300-14.200', '#f2c64e', 2),
    mushrooms: () => [[-7, 5], [-2.500, 7], [2.500, 6], [7, 4.500]].map(([x, h]) => box(x - .8, -h, 1.600, h + 1, '#fff1d6') + shape(`M${x - 3} ${-h + .5}a3 3.200 0 0 1 6 0z`, '#e2503f') + circ(x - 1, -h - 1.300, .5, '#fff') + circ(x + .9, -h - .8, .5, '#fff')).join(''),
    lantern: () => line2('M0 1v-9', '#7a4f2e', 1) + box(-1.900, -12, 3.800, 4.500, '#ffd75e', { rx: .8, class: 'z' }) + shape('M-2.600-12h5.200L0-14.500z', '#7a4f2e'),
    snail: () => shape('M-5 1q-1-3 1-4 1 2.500 3 2.500h5l1 1.500z', '#ffd9a8') + circ(1.500, -3, 3, '#c97bd6') + line2('M1.500-3a1.200 1.200 0 1 1 1.200 1.200', '#8d3fa0', .8) + line2('M-3.500-3-4.500-6M-3-3-2.500-6', '#ffd9a8', .7),
  });
  /** Things in the shop that cost only points. */
  const DECOR = [['cap', 'Cap for the creature', 250], ['snowman', 'Snowman', 300], ['lights', 'Lights on the house', 400], ['scope', 'Telescope', 400], ['cape', 'Trophy hunter cape', 500], ['tv', 'TV and a console', 600], ['vespa', 'Red scooter', 700], ['oven', 'Pizza oven', 800], ['balloon', 'Hot-air balloon', 900], ['rocket', 'Rocket', 1200], ['hall', 'Trophy hall', 2200], ['ring', 'Ring around the planet', 3000]];
  const DECOR_AT = { tv: -66, scope: 55, vespa: 96, oven: 135, snowman: 173, hall: 241, balloon: 16, rocket: 312 };
  const DECOR_NAME = Object.fromEntries(DECOR.map(([k, n]) => [k, n]));
  /** What each level adds, from level 2 on, so a level is always something to see. */
  const LEVEL_NEW = ['Moss', 'Grass', 'A cloud', 'Butterflies', 'Greener hills', 'Birds', 'A second cloud', 'Fireflies', 'A rainbow', 'More birds', 'A snail', 'Northern lights', 'A third cloud', 'More butterflies', 'A shooting star', 'More fireflies', 'A fourth cloud', 'Pink daisies', 'A golden edge', 'A sky whale', 'A fifth cloud', 'A trophy in the stars', 'A golden glow'];
  const levelNew = (l) => LEVEL_NEW[l - 2] || '';

  // ---------- The creature ----------
  /** How it is on one day. The lowest it gets is asleep. */
  function mood(S, d) {
    const x = S.days[d]; if (!x || !Object.keys(x.done).length) return 'asleep';
    return x.done.bed && x.done.bed.ok ? 'night' : x.full ? 'full' : x.min ? 'cosy' : x.good ? 'happy' : 'awake';
  }
  const SAYS = { asleep: 'is asleep. One tick wakes it up.', awake: 'is up and about.', happy: 'is happy. That is a good day.', full: 'is dancing. Everything is done!', cosy: 'has a blanket. Slow days are fine.', night: 'is in bed too. Good night.' };
  /** What it wears comes from what was done that day, and from the shop. */
  function buddy(S, d, level, jump) {
    const m = mood(S, d), did = (id) => { const x = S.days[d]; return !!x && !!x.done[id] && x.done[id].ok; }, own = (id) => S.bought.some((b) => b.decor === id), up = m === 'full' || m === 'happy', shut = m === 'asleep' || m === 'night', ink = '#4a2413', glass = '#1d3a44';
    const eyes = shut ? line2('M-5-12.500q1.600 1.400 3.200 0M1.800-12.500q1.600 1.400 3.200 0', ink, .9) : up ? line2('M-5-12q1.600-2.200 3.200 0M1.800-12q1.600-2.200 3.200 0', ink, 1) : circ(-3.4, -12.7, 1.25, ink) + circ(3.4, -12.7, 1.25, ink) + circ(-3, -13.2, .4, '#fff') + circ(3.8, -13.2, .4, '#fff');
    const mouth = shut ? line2('M-1.200-9.600q1.200 1 2.400 0', ink, .8) : did('am') ? shape('M-2.600-10.200h5.200q-.4 2.900-2.600 2.900t-2.600-2.900z', '#fff', { stroke: ink, 'stroke-width': .6 }) : line2('M-1.700-9.800q1.700 1.500 3.400 0', ink, .8);
    const arms = up ? line2('M-8-8-12-13M8-8 12-13', '#f29a60', 2.6) : line2('M-8.500-7-10.500-3M8.500-7 10.500-3', '#f29a60', 2.6);
    const top = m === 'full' ? shape('M-4.500-19 0-29 4.500-19q-4.500 1.800-9 0z', '#5cc4e8') + circ(0, -29, 1.7, '#f2c64e') + circ(-.8, -22, .8, '#fff') + circ(1.2, -24.5, .7, '#fff')
      : m === 'night' ? shape('M-7.500-16.500Q-2-27 11-21q-3 .5-3.500 4.500-7.500-2.600-15 0z', '#6f7fe0') + circ(11, -20.5, 1.8, '#fff') + line2('M-7.500-16.500q7.500-2.600 15 0', '#ffffff', 2)
      : own('cap') ? `<g transform="translate(0 -14.500)">${DRAW.cap()}</g>`
      : line2('M0-19v-5', '#4fa352', 1.1) + shape('M0-23c-1-3-4-3.500-6-2.500 1 2.500 3.500 3.500 6 2.500zM0-23c1-3 4-3.500 6-2.500-1 2.500-3.500 3.500-6 2.500z', '#7fce62') + (level >= 5 ? `<g transform="translate(0 -19)">${daisy(0, 7, '#ff9ec4')}</g>` : '');
    const blanket = m === 'cosy' || m === 'night' ? shape('M-10.500-7Q0-3.500 10.500-7L12 1H-12z', m === 'night' ? '#6f7fe0' : '#7fb6d9') + line2('M-8-3Q0-.500 8-3', '#ffffff', 1) + (m === 'cosy' ? box(9, -8, 5, 5, '#fff', { rx: 1 }) : '') : '';
    return `<g class="buddy ${m} ${jump ? 'jump' : ''}"><g transform="scale(1.15)">${own('cape') ? DRAW.cape() : ''}${arms}${circ(-6, -18, 2.5, '#f29a60')}${circ(6, -18, 2.5, '#f29a60')}${el('ellipse', { cx: -4, cy: 0, rx: 3.2, ry: 1.7, fill: '#d97b42' })}${el('ellipse', { cx: 4, cy: 0, rx: 3.2, ry: 1.7, fill: '#d97b42' })}
    ${shape('M-9-4C-10-14-7-20 0-20S10-14 9-4C8 1-8 1-9-4z', '#ffb27a')}${el('ellipse', { cx: 0, cy: -4.5, rx: 5.5, ry: 4, fill: '#ffe6cb' })}${circ(-6.2, -10, 1.5, '#ff8a70')}${circ(6.2, -10, 1.5, '#ff8a70')}${eyes}${mouth}
    ${did('read') && !shut ? circ(-3.4, -12.6, 2.7, 'none', { stroke: glass, 'stroke-width': .8 }) + circ(3.4, -12.6, 2.7, 'none', { stroke: glass, 'stroke-width': .8 }) + line2('M-.700-12.800h1.400', glass, .8) : ''}
    ${did('gym') && m !== 'night' ? line2('M-7.300-16.600Q0-18.400 7.300-16.600', '#e2503f', 2.2) : ''}${did('italian') ? line2('M-8.300-7.400q3 1.700 5.500 1.800', '#3f9a55', 2.4) + line2('M-2.800-5.600h5.600', '#ffffff', 2.4) + line2('M2.800-5.600q2.500-.100 5.500-1.800', '#e2503f', 2.4) : ''}${blanket}${top}</g>
    ${shut ? '<g fill="#f3f7ee" font-size="7" font-weight="700"><text x="13" y="-20" class="z">z</text><text x="18" y="-27" class="z" style="animation-delay:-1.2s">z</text></g>' : ''}</g>`;
  }

  // ---------- The planet ----------
  const rnd = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')})`;
  const PETALS = [-12, 9, -9, 13, -43, 50, -47, 54, 84, -74, 88, -78, 122, 160, 206, 164, 244, 248, 204, 118], LAMPS = [-16, 52, -45, 82, 120, 207, 162, 246, -72, 126];
  const cloud = (x, y, k, i) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="drift" style="animation-delay:${-i * 7}s" opacity=".9">${circ(-7, 0, 5, '#fff')}${circ(0, -3.5, 6.5, '#fff')}${circ(7.5, 0, 4.5, '#fff')}${box(-8, -.5, 16, 5.2, '#fff', { rx: 2.6 })}</g></g>`;
  /** The same planet twice: `near` is the hill on Today, otherwise the whole globe. */
  function globe(S, d, { near = false, spin = 0, jump = false } = {}) {
    const n = R.tally(S), level = R.levelOf(n.good), rad = near ? 94 + level * 1.2 : 80 + level * 1.1, t = Math.min(1, (level - 1) / 5), P = (a, r) => `${(r * Math.sin(a * Math.PI / 180)).toFixed(1)} ${(-r * Math.cos(a * Math.PI / 180)).toFixed(1)}`;
    const [x, y, w, h] = near ? [-88, -rad - 58, 176, 78] : [-190, -190, 380, 380], own = (id) => S.bought.some((b) => b.decor === id), big = near ? 1 : 1.45, has = (l) => level >= l, m = +d.slice(5, 7);
    const put = (a, r, inner, k = big) => `<g transform="rotate(${a}) translate(0 ${(-r).toFixed(1)}) scale(${k})">${inner}</g>`;
    const ls = R.stage(n.lake), lw = 4 + ls * 2.3;
    const lake = ls ? shape(`M${P(30 - lw, rad + 1)}A${rad + 1} ${rad + 1} 0 0 1 ${P(30 + lw, rad + 1)}Q${P(30, rad - 12 - ls * 5)} ${P(30 - lw, rad + 1)}z`, '#4fb9e3') + line2(`M${P(30 - lw * .5, rad - 5)}A${rad - 5} ${rad - 5} 0 0 1 ${P(30 + lw * .2, rad - 5)}`, '#c6ecfa', 1.3) + (ls >= 3 ? put(30, rad, line2('M0 0v-13', '#7a4f2e', 1) + shape('M.800-13 8-3H.800zM-.800-11-5.500-3h4.700z', '#ffffff') + shape('M-7-1.500H8L5 2H-4.500z', '#c9653f'), 1) : '') + (ls >= 2 ? put(30 - lw * .62, rad, circ(0, -1, 2, '#fff') + circ(1.8, -3, 1.3, '#fff') + shape('M3-3.200l1.800.500-1.800.600z', '#ff9a3c'), 1) : '') + (ls >= 5 ? put(30 + lw + 2, rad, box(-2.5, -17, 5, 18, '#fff') + box(-2.5, -12, 5, 4, '#e2503f') + circ(0, -19, 2.6, '#ffd75e'), 1) : '') : '';
    const glow = { asleep: .12, awake: .25, cosy: .3, happy: .45, full: .65, night: .1 }[mood(S, d)];
    const clouds = [4, 8, 14, 18, 22].filter(has).length, birds = [7, 11].filter(has).length * 3, moths = [5, 15].filter(has).length * 2, flies = [9, 17].filter(has).length * 5;
    const CLOUDS = near ? [[60, -rad - 44, .8], [-62, -rad - 26, .6], [78, -rad - 14, .5], [22, -rad - 50, .5], [-24, -rad - 44, .45]] : [[-120, -110, 1.6], [118, -128, 1.5], [135, 70, 1.4], [-140, 80, 1.5], [10, 158, 1.3]];
    const spots = [[-40, -30, 20, 12], [35, 20, 26, 15], [-20, 48, 18, 10], [50, -35, 12, 8], [-62, 22, 9, 6], [5, -8, 11, 7]];
    const season = m === 12 || m <= 2 ? ['#ffffff', 1] : m <= 5 ? ['#ffc2da', 1.2] : m >= 9 && m <= 11 ? ['#e89a4a', 1.3] : null;
    return `<svg class="world" viewBox="${x} ${y.toFixed(1)} ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="sky" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${near ? 170 : 200}"><stop offset=".5" stop-color="${mood(S, d) === 'night' ? '#26406e' : '#2c8a86'}"/><stop offset="1" stop-color="#08211f"/></radialGradient><radialGradient id="ball" cx=".35" cy=".25" r=".85"><stop stop-color="${mix([176, 163, 143], [138, 212, 112], t)}"/><stop offset="1" stop-color="${mix([92, 82, 72], [38, 116, 74], t)}"/></radialGradient></defs>
    <rect x="${x}" y="${y.toFixed(1)}" width="${w}" height="${h}" fill="url(#sky)"/>
    ${Array.from({ length: Math.min(70, 3 + n.star) }, (_, i) => circ((x + rnd(i + 1) * w).toFixed(1), (y + rnd(i + 40) * h * (near ? .62 : 1)).toFixed(1), (.4 + rnd(i + 80) * (near ? .6 : 1.1)).toFixed(2), '#fff8dc')).join('')}
    ${has(13) ? [0, 1, 2].map((i) => line2(near ? `M-88 ${-rad - 40 + i * 5}q30-12 60 0t60 0 60 0` : `M-190 ${-150 + i * 9}q50-22 95 0t95 0 95 0 95 0`, ['#6ff0b8', '#7fd4ff', '#c79bff'][i], near ? 3 : 6, { opacity: .28, class: 'z', style: `animation-delay:${-i}s` })).join('') : ''}
    ${has(16) ? `<g class="shoot">${line2(near ? `M50 ${-rad - 52}l16-5` : 'M60-170l34-12', '#fff8dc', near ? 1 : 2)}</g>` : ''}
    ${has(23) ? `<g transform="translate(${near ? `-50 ${-rad - 40}` : '-140 -20'}) scale(${near ? .7 : 1.3})">${line2('M-10-12H10L6 0H-6zM0 0v7M-5 7H5', '#fff8dc', .6, { opacity: .7 })}${[[-10, -12], [10, -12], [6, 0], [-6, 0], [0, 7], [-5, 7], [5, 7]].map(([a, b]) => circ(a, b, 1.3, '#fff8dc')).join('')}</g>` : ''}
    ${near ? '' : Array.from({ length: Math.min(12, n.moons) }, (_, i) => `<g transform="translate(${P(-50 + i * 30, 177)})">${circ(0, 0, 8, '#d5edf7')}${circ(-2.5, -2, 1.8, '#a9cfe0')}${circ(3, 2.5, 1.3, '#a9cfe0')}</g>`).join('')}
    ${!near && own('ring') ? `<path d="M${-rad * 1.42} 0A${rad * 1.42} ${rad * .32} 0 0 1 ${rad * 1.42} 0" transform="rotate(-16)" fill="none" stroke="#f2c64e" stroke-width="7" opacity=".8"/>` : ''}
    ${has(10) ? `<g transform="rotate(${near ? 34 : -34})">${['#ff7a59', '#f2c64e', '#7fce62', '#5cc4e8', '#c79bff'].map((c, i) => el('circle', { cx: 0, cy: -rad, r: (near ? 40 : 58) - i * (near ? 2 : 3), fill: 'none', stroke: c, 'stroke-width': near ? 2 : 3, opacity: .55 })).join('')}</g>` : ''}
    ${CLOUDS.slice(0, clouds).map(([a, b, k], i) => cloud(a, b.toFixed(1), k, i)).join('')}
    ${has(21) ? `<g transform="translate(${near ? `62 ${(-rad - 26).toFixed(1)}` : '-112 138'}) scale(${near ? .8 : 1.5})"><g class="bob">${shape('M-13 0C-12-8 4-9 10-3l5-4-1 6 3 3-7 0C5 6-11 7-13 0z', '#8fb4e8')}${shape('M-12 2c4 4 13 4 18 0-5 1.500-12 1.500-18 0z', '#e6f0ff')}${circ(-8, -1.5, .9, '#1b2226')}</g></g>` : ''}
    ${circ(0, 0, rad + 9, has(24) ? '#ffcf4a' : '#ffe9a0', { opacity: has(24) ? Math.max(.5, glow) : glow })}
    <g class="spin" style="transform:rotate(${near ? 0 : spin}deg)">${circ(0, 0, rad, 'url(#ball)')}${circ(0, 0, rad - 2.5, 'none', { stroke: has(20) ? '#f6dc7a' : mix([190, 178, 158], [160, 226, 124], t), 'stroke-width': 5 })}
    ${spots.map(([a, b, rx, ry]) => el('ellipse', { cx: a, cy: b, rx, ry, fill: t > .5 ? '#a6e07f' : '#4c4238', opacity: t > .5 ? .35 : .28 })).join('')}
    ${lake}${THINGS.filter(([k]) => k !== 'lake' && n[k]).map(([k, , , , a]) => put(a, rad - 1, DRAW[k](R.stage(n[k])) + (k === 'house' && own('lights') ? DRAW.lights(R.stage(n.house)) : ''))).join('')}
    ${LAMPS.slice(0, Math.ceil(n.lamp / 5)).map((a) => put(a, rad, DRAW.lantern(), near ? .8 : 1)).join('')}${PETALS.slice(0, n.daisy).map((a, i) => put(a, rad, daisy(0, 4 + i % 3, has(19) && i % 2 ? '#ffb3d1' : '#ffffff'), 1)).join('')}
    ${Array.from({ length: Math.min(5, n.backs) }, (_, i) => put([-21, 205, 86, 158, 285][i], rad, DRAW.mushrooms(), near ? .7 : .9)).join('')}
    ${Object.entries(DECOR_AT).filter(([k]) => own(k)).map(([k, a]) => put(a, rad + (k === 'balloon' ? 27 * big : k === 'rocket' ? 34 : 0), DRAW[k]())).join('')}${has(12) ? put(21, rad, DRAW.snail(), near ? .9 : 1.2) : ''}
    ${Array.from({ length: moths }, (_, i) => put([-6, 40, -36, 70][i], rad + 13, `<g class="bob" style="animation-delay:${-i}s">${el('ellipse', { cx: -1.6, cy: 0, rx: 1.7, ry: 2.4, fill: ['#ffd75e', '#ff9ec4'][i % 2] })}${el('ellipse', { cx: 1.6, cy: 0, rx: 1.7, ry: 2.4, fill: ['#ffd75e', '#ff9ec4'][i % 2] })}</g>`, near ? .8 : 1.2)).join('')}
    ${Array.from({ length: flies }, (_, i) => put(-50 + i * 37, rad + 6 + (i * 5) % 9, circ(0, 0, 1, '#f9ff9a', { class: 'z', style: `animation-delay:${-i * .5}s` }), near ? .8 : 1.3)).join('')}</g>
    ${Array.from({ length: birds }, (_, i) => line2(near ? `M${-40 + i * 9} ${(-rad - 47 + (i % 3) * 3).toFixed(1)}q1.500-2 3 0q1.500-2 3 0` : `M${-70 + i * 14} ${-152 + (i % 3) * 7}q2.500-3.500 5 0q2.500-3.500 5 0`, '#ffffff', near ? .8 : 1.3)).join('')}
    <g transform="translate(0 ${(-rad).toFixed(1)}) scale(${big})">${buddy(S, d, level, jump)}</g>
    ${!near && own('ring') ? `<path d="M${-rad * 1.42} 0A${rad * 1.42} ${rad * .32} 0 0 0 ${rad * 1.42} 0" transform="rotate(-16)" fill="none" stroke="#f2c64e" stroke-width="7"/>` : ''}
    ${season ? Array.from({ length: near ? 9 : 16 }, (_, i) => circ((x + rnd(i + 200) * w).toFixed(1), y.toFixed(1), season[1] * (near ? .8 : 1.6), season[0], { class: 'fall', style: `animation-delay:${(-rnd(i + 300) * 12).toFixed(1)}s`, opacity: .8 })).join('') : ''}</svg>`;
  }
  /** What is new after a tick, in words. */
  function grown(was, now) {
    const out = [];
    for (const [k, name, icon] of THINGS) if (R.stage(now[k]) > R.stage(was[k])) out.push({ planet: true, icon, grade: 'gold', title: R.stage(was[k]) ? `${name} grew` : `New: ${name.toLowerCase()}`, ...(R.stage(was[k]) || k === 'wild' ? {} : { note: 'Outside, and a new room inside' }) });
    const l = R.levelOf(now.good); if (l > R.levelOf(was.good)) out.push({ planet: true, icon: 'globe', grade: 'gold', title: `Level ${l}: ${levelNew(l).toLowerCase()}` });
    if (now.lamp > was.lamp && now.lamp % 5 === 1) out.push({ planet: true, icon: 'bed', grade: 'gold', title: 'New: a lantern', ...(was.lamp ? {} : { note: 'Outside, and a new room inside' }) });
    return out;
  }
  root.Planet = { THINGS, DECOR, DECOR_AT, DECOR_NAME, DRAW, SAYS, mood, globe, grown, levelNew };
})(globalThis);
