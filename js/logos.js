// The crests above the name, one per theme, each drawn around 0 0 to fill 160 x 56.
// They share one style: light from the top left, a clean dark edge, and shading in two or three steps.
// Brrrilliant, Jingletastic and Pixcellent have their own in js/themes.js and js/pixelart.js.
const range = n => Array.from({ length: n }, (_, i) => i);
const n1 = v => +v.toFixed(1);
const pair = shape => shape + `<g transform="scale(-1 1)">${shape}</g>`;
const lines = (d, c, w, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const burst = (x, y, out, inn, n) => 'M' + range(n * 2).map(i => { const r = i % 2 ? inn : out, a = i * Math.PI / n; return `${n1(x + Math.sin(a) * r)} ${n1(y - Math.cos(a) * r)}`; }).join('L') + 'Z';
const stops = list => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('');
const fade = (id, list, dir = 'x2="0" y2="1"') => `<linearGradient id="${id}" ${dir}>${stops(list)}</linearGradient>`;
const ball = (id, list) => `<radialGradient id="${id}" cx=".36" cy=".3" r=".78">${stops(list)}</radialGradient>`;
const SIDE = 'x2="1" y2="0"', GOLD = [[0, '#fff3c0'], [.35, '#f8cf5e'], [.72, '#dc962a'], [1, '#b06c18']];
const at = (x, y, turn, s, shape) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${shape}</g>`;
// A leaf in two halves, 24 long, with a dark edge and a pale vein. Point it with at()
const leaf = (lit, shade, edge, vein, fat = 8) => `<path fill="${shade}" stroke="${edge}" stroke-width="1.5" stroke-linejoin="round" d="M0 0Q8-${fat} 24-1 15 ${fat} 0 0Z"/><path fill="${lit}" d="M0 0Q8-${fat} 24-1 12-1.5 0 0Z"/>${lines('M1 0Q12-1.5 21-1', vein, .9)}`;
const berry = (x, y, r, a, b, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${b}" stroke="${c}" stroke-width="1"/><circle cx="${n1(x - r * .32)}" cy="${n1(y - r * .36)}" r="${n1(r * .34)}" fill="${a}"/>`;

const castle = () => {
  const sword = `<g transform="translate(0 3) rotate(-70)"><path fill="#f6f9ff" stroke="#20253f" stroke-width="1.6" stroke-linejoin="round" d="M-3.3-65 0-74 3.3-65V33H-3.3Z"/><path fill="#9fabc9" d="M0-74 3.3-65V33H0Z"/><path fill="#d5ddee" d="M-.9-60H.9V30H-.9Z"/>
    <path fill="url(#lcg)" stroke="#4a2708" stroke-width="1.3" stroke-linejoin="round" d="M-11 31Q-8 34 0 33T11 31L10 38Q4 39.5 0 39T-10 38Z"/><path fill="#8c2f35" stroke="#3d0f18" stroke-width="1" d="M-2.3 39H2.3V49H-2.3Z"/><path d="M-2.3 42.5 2.3 40.8M-2.3 46 2.3 44.3" stroke="#e0a06a" stroke-width=".9"/><circle cy="52" r="4" fill="url(#lcg)" stroke="#4a2708" stroke-width="1.2"/></g>`;
  return `<defs>${fade('lcg', GOLD)}${fade('lcb', [[0, '#a86a14'], [.2, '#ffe486'], [.5, '#f0b43c'], [.8, '#fbd66c'], [1, '#9a5c10']], SIDE)}${fade('lcv', [[0, '#d23a50'], [1, '#6c1228']])}</defs>${pair(sword)}
    <path fill="#8d5510" stroke="#4a2708" stroke-width="1.6" stroke-linejoin="round" d="M-24 8-20-9-8 0 8 0 20-9 24 8Z"/><path fill="url(#lcv)" d="M-20 14Q-24-9-7-13 0-17 7-13 24-9 20 14Z"/><path d="M-9-11Q-13 0-11 12M9-11Q13 0 11 12" stroke="#5e0d20" stroke-width="1.2" fill="none" opacity=".7"/>
    <path fill="url(#lcg)" stroke="#4a2708" stroke-width="1.7" stroke-linejoin="round" d="M-25 17-31-14Q-22-9-14-.5-6-10 0-22 6-10 14-.5 22-9 31-14L25 17Q0 23-25 17Z"/><path d="M-27.5-9.5Q-20-5-14 3-6-6 0-17.5" stroke="#fffbe2" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".9"/><path fill="#a96213" opacity=".45" d="M14-.5Q22-9 31-14L25 17Q18 19 12 19.8 18 9 14-.5Z"/>
    ${[[-31, -15, 3.6], [31, -15, 3.6], [0, -23, 4.2]].map(([x, y, r]) => berry(x, y, r, '#fffdf0', '#f9d468', '#4a2708')).join('')}
    <path fill="url(#lcb)" stroke="#4a2708" stroke-width="1.6" stroke-linejoin="round" d="M-26 14Q0 20.5 26 14V21.5Q0 28-26 21.5Z"/><path d="M-24.5 15.8Q0 21.9 24.5 15.8" stroke="#fff6cc" stroke-width=".9" fill="none"/>
    <path fill="#e8324a" stroke="#6c0d1e" stroke-width="1" d="M0 16.6 5 21 0 25.3-5 21Z"/><path fill="#ff9aa8" d="M0 16.6-5 21H0Z"/>${pair(`<ellipse cx="12.5" cy="20" rx="3" ry="2.5" fill="#3f80e6" stroke="#123a80" stroke-width=".9"/><circle cx="11.7" cy="19.2" r=".9" fill="#cfe4ff"/>${berry(20.5, 18.4, 1.5, '#fff', '#efe7d6', '#8a5a1c')}`)}`;
};

// Ctrl + Duck + Del: three chunky keys, seen from a little above. The duck is js/themes.js's rubber duck.
const key = (x, y, w, h, [lit, face, side, edge], id, art = '') => `<defs>${fade(id, [[0, lit], [1, face]])}</defs><path fill="${side}" stroke="${edge}" stroke-width="1.8" stroke-linejoin="round" d="M${x - w / 2 + 3} ${y - h / 2}H${x + w / 2 - 3}Q${x + w / 2} ${y - h / 2} ${x + w / 2} ${y - h / 2 + 3}L${x + w / 2 + 1.5} ${y + h / 2 + 3}Q${x + w / 2 + 1.5} ${y + h / 2 + 7} ${x + w / 2 - 3} ${y + h / 2 + 7}H${x - w / 2 + 3}Q${x - w / 2 - 1.5} ${y + h / 2 + 7} ${x - w / 2 - 1.5} ${y + h / 2 + 3}L${x - w / 2} ${y - h / 2 + 3}Q${x - w / 2} ${y - h / 2} ${x - w / 2 + 3} ${y - h / 2}Z"/><rect x="${x - w / 2 + 2.6}" y="${y - h / 2 + 1.8}" width="${w - 5.2}" height="${h - 2}" rx="4.5" fill="url(#${id})"/><path d="M${x - w / 2 + 7} ${y - h / 2 + 3.2}H${x + w / 2 - 7}" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".55"/>${art}`;
const code = duck => {
  const say = (x, text, c) => `<text x="${x}" y="11.5" text-anchor="middle" style="font-weight:800;letter-spacing:-.02em;word-spacing:0" font-size="17" fill="${c}">${text}</text>`, plus = x => lines(`M${x - 3.2} 6H${x + 3.2}M${x} 2.8V9.2`, '#04170d', 4.6) + lines(`M${x - 3.2} 6H${x + 3.2}M${x} 2.8V9.2`, '#d9ffe9', 2);
  return key(-54, 6, 44, 27, ['#7dffb4', '#2fd07c', '#12804a', '#04170d'], 'lkc', say(-54, 'Ctrl', '#053a20')) + key(54, 6, 44, 27, ['#ffa8e4', '#f062c2', '#9c2c7c', '#1d0616'], 'lkd', say(54, 'Del', '#4a0a38')) + plus(-27) + plus(27)
    + key(0, 11, 42, 19, ['#35544a', '#22382f', '#101d18', '#04100a'], 'lkk') + `<ellipse cy="15.5" rx="16" ry="2.8" fill="#04100a" opacity=".55"/><g transform="translate(0 -4.5)">${duck}</g>`;
};

const bean = `<ellipse rx="6.8" ry="4.7" fill="url(#lfb)" stroke="#2a1006" stroke-width="1.2"/>${lines('M-5.3 .6Q-2.2-2.3 0 0T5.3-.6', '#2a1006', 1.3)}${lines('M-4-2.6Q-1.5-3.8 1-3.5', '#d99a6a', .9)}`;
const coffee = () => {
  const green = leaf('#7fd19a', '#3c9467', '#123d2a', '#d6f7dc', 9);
  return `<defs>${ball('lfb', [[0, '#b0703f'], [.5, '#7c4526'], [1, '#4a2411']])}<radialGradient id="lfc"><stop offset=".3" stop-color="#c98348"/><stop offset=".78" stop-color="#9a5526"/><stop offset="1" stop-color="#5a2b10"/></radialGradient>${fade('lfw', [[0, '#ffffff'], [.6, '#f3e6d0'], [1, '#cdb595']])}</defs>
    ${pair(lines('M26 15Q46 18 66 2', '#4a3820', 2.2) + at(36, 11, -34, 1.15, green) + at(50, 9, -46, 1.05, green) + at(62, 4, -24, .9, green) + at(33, 19.5, 12, .95, bean) + at(46.5, 18, -14, 1, bean) + at(59.5, 12, -36, .95, bean))}
    <ellipse cx="1" cy="2" rx="27" ry="25.8" fill="#1b100a" opacity=".35"/><circle r="26.3" fill="url(#lfw)" stroke="#8a6a48" stroke-width="1.2"/><circle r="22.5" fill="none" stroke="#c9ae8b" stroke-width="1"/>
    <path d="M14-14 20.5-20.5Q26.5-26 27.5-20.5 27-15.5 18.5-11" fill="none" stroke="#7a5a3a" stroke-width="6.4" stroke-linecap="round"/><path d="M14-14 20.5-20.5Q26.5-26 27.5-20.5 27-15.5 18.5-11" fill="none" stroke="#fffaf0" stroke-width="3.8" stroke-linecap="round"/>
    <circle r="19.6" fill="url(#lfw)" stroke="#8a6a48" stroke-width="1.2"/><circle r="16.7" fill="url(#lfc)" stroke="#6a3a1a" stroke-width="1"/>
    <path fill="#fff2dc" d="M0 13Q-4.5 8-9.5 4-13.8 0-13-5-11.5-10.5-6-10-1.5-9.5 0-5.5 1.5-9.5 6-10 11.5-10.5 13-5 13.8 0 9.5 4 4.5 8 0 13Z"/><path d="M0 8.8Q-4 5-7 2.3-10-.5-9.3-4-8.3-7-5-6.5-1.4-5.8 0-1.6 1.4-5.8 5-6.5 8.3-7 9.3-4 10-.5 7 2.3 4 5 0 8.8Z" fill="#c4834e"/><path d="M0 5.2Q-2.7 2.8-4.7.9-6.7-1-6-3-5-4.8-2.9-3.7-.8-2.5 0 .8.8-2.5 2.9-3.7 5-4.8 6-3 6.7-1 4.7.9 2.7 2.8 0 5.2Z" fill="#fff2dc"/>
    <path d="M-14.8-6Q-12.5-12-7-14.6" stroke="#fff" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".55"/>`;
};

// Bent glass tubes: a wide soft glow, a tighter one, the colour, and a white-hot core
const tube = (d, c, w = 2.6) => lines(d, c, w * 3.6, 'opacity=".13"') + lines(d, c, w * 2, 'opacity=".28"') + lines(d, c, w) + lines(d, '#fff', w * .34, 'opacity=".92"');
const contemporary = () => `<defs><linearGradient id="lns" x2="0" y2="1"><stop stop-color="#ff4fb0" stop-opacity=".1"/><stop offset="1" stop-color="#ffb45e" stop-opacity=".5"/></linearGradient></defs><path fill="url(#lns)" d="M-30 9A30 30 0 0 1 30 9Z"/>
  ${tube('M-30 9A30 30 0 0 1 30 9', '#ff4fb0', 3.4)}${tube('M-66 9H66', '#4fdcff', 3)}${tube('M-38 17H38', '#4fdcff', 2.6)}${tube('M-16 24.5H16', '#4fdcff', 2.4)}`;

// Running through the banner: crepe paper on two poles, and js/themes.js's crow bursting out of the middle
const footy = crow => {
  const sheet = 'M-72-16Q-48-21-24-17T24-17T72-16V17Q48 21 24 17T-24 17T-72 17Z', hoop = (y, w, c) => `<path d="M-76 ${y}Q-48 ${y - 4.5}-24 ${y}T24 ${y}T76 ${y}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
  const rip = (k, j) => 'M' + range(26).map(i => { const a = i * Math.PI / 13, r = (i % 2 ? .8 : 1) * (1 + ((i * 7 + j) % 5 - 2) * .05) * k; return `${n1(Math.sin(a) * r * 1.24)} ${n1(-Math.cos(a) * r)}`; }).join('L') + 'Z';
  const flap = (x, y, turn, c, d) => `<g transform="translate(${x} ${y}) rotate(${turn})"><path fill="${c}" stroke="#0a1330" stroke-width="1.3" stroke-linejoin="round" d="M-6 0 6 0Q7-7 1-12-1-5-6 0Z"/><path fill="${d}" d="M1-12Q7-7 6 0L2 0Q4-6 1-12Z"/></g>`, pole = `<path d="M74-24V27" stroke="#3a1f0c" stroke-width="5.4" stroke-linecap="round"/><path d="M74-24V27" stroke="#c98d4c" stroke-width="3"/><path d="M73.2-22V26" stroke="#f3cf98" stroke-width="1"/>${berry(74, -24.5, 3.3, '#fffbe0', '#f8cf5e', '#5a3208')}`;
  return `<defs><clipPath id="lsc"><path d="${sheet}"/></clipPath>${fade('lss', [[0, '#fff', .26], [.25, '#fff', 0], [.5, '#000', .22], [.75, '#fff', .2], [1, '#000', .2]], SIDE)}<radialGradient id="lsk"><stop stop-color="#fff8d8"/><stop offset=".6" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffc13c"/></radialGradient></defs>${pair(pole)}
    <path fill="#17295c" d="${sheet}"/><g clip-path="url(#lsc)">${hoop(-9, 7.5, '#e2344a')}${hoop(-1.5, 4.2, '#ffcb3d')}${hoop(6, 7.5, '#e2344a')}<path fill="url(#lss)" d="M-72-24H72V24H-72Z"/></g><path d="${sheet}" fill="none" stroke="#0a1330" stroke-width="2" stroke-linejoin="round"/>
    <path fill="#fffdf4" stroke="#0a1330" stroke-width="1.8" stroke-linejoin="round" d="${rip(27, 0)}"/><path fill="url(#lsk)" d="${rip(22.5, 2)}"/>${flap(-27, -10, -62, '#ff6a78', '#b51a31')}${flap(-28, 10, -118, '#ffdc74', '#d99a1e')}${flap(27, -10, 62, '#ffdc74', '#d99a1e')}${flap(28, 11, 120, '#ff6a78', '#b51a31')}${crow}
    <g stroke="#0a1330" stroke-width=".8"><path fill="#ffcb3d" d="M-41-25 -36-27 -35-23Z"/><path fill="#e2344a" d="M40-27 45-25 41-22.5Z"/><path fill="#fffdf4" d="M-52 23.5 -47 25 -51 27.5Z"/><path fill="#ffcb3d" d="M50 23 54 26 49 27Z"/></g>`;
};

const forest = () => {
  const a = leaf('#a6d864', '#5f9e3c', '#1f3d18', '#e6fbb8'), b = leaf('#7fbf52', '#43802f', '#1f3d18', '#cdf09c');
  const scales = range(4).flatMap(r => range(7).map(i => [(i - 3) * 5.6 + (r % 2) * 2.8, -16 + r * 4.4])).filter(([x, y]) => (x / 17) ** 2 + ((y + 3) / 16) ** 2 < .92 && y < -1);
  return `<defs>${fade('lwn', [[0, '#8a4a16'], [.25, '#f0b04c'], [.55, '#d4862e'], [1, '#7c4212']], SIDE)}${fade('lwc', [[0, '#a87440'], [1, '#573214']])}</defs>
    ${pair(lines('M16 13Q46 17 72-5', '#1f3d18', 3.4) + lines('M16 13Q46 17 72-5', '#8a6a3a', 1.7) + at(28, 13.5, 34, .85, b) + at(42, 12, 40, .85, b) + at(55, 6.5, 30, .8, b) + at(24, 12.5, -42, 1, a) + at(37, 12.5, -50, 1.05, a) + at(50, 9, -56, 1, a) + at(61, 3.5, -58, .85, a) + at(68, -2, -22, .5, a) + berry(40, 20, 3.3, '#ffb3a0', '#e2402f', '#5c100e') + berry(46.5, 21.3, 3, '#ffb3a0', '#cf3026', '#5c100e'))}
    <path d="M-1-15Q-3-21 3-23.5" stroke="#331a08" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M-1-16Q-2-21 3-23.3" stroke="#9a6a3a" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <path fill="url(#lwn)" stroke="#331a08" stroke-width="1.8" stroke-linejoin="round" d="M-14.5-3Q-16 12-5 21-1.8 23.5 0 27 1.8 23.5 5 21 16 12 14.5-3Z"/><path d="M-9.5 3Q-9.5 12-4 17" stroke="#ffeab4" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".9"/>
    <path fill="url(#lwc)" stroke="#331a08" stroke-width="1.8" stroke-linejoin="round" d="M-18.5-2.5Q-19-18 0-18.5 19-18 18.5-2.5 9 2.5 0 2.5T-18.5-2.5Z"/><path d="${scales.map(([x, y]) => `M${n1(x - 2.5)} ${n1(y)}q2.5 3.4 5 0`).join('')}" stroke="#331a08" stroke-width="1.1" stroke-linecap="round" fill="none"/><path d="M-14-9Q-11-14.5-4-15.8" stroke="#e8c08a" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".8"/>`;
};

// The helmet is js/themes.js's
const gridiron = helmet => `<defs>${fade('lgo', [[0, '#ffab5c'], [.5, '#ff7a1f'], [1, '#c94f08']])}${fade('lgw', [[0, '#ffffff'], [1, '#b9c1ce']])}${fade('lgr', [[0, '#ffffff'], [.5, '#aab3c2'], [1, '#6a7382']])}${ball('lgd', [[0, '#3a3f4d'], [1, '#101218']])}</defs>${pair(`<g stroke="#0c0d12" stroke-width="1.7" stroke-linejoin="round"><path fill="url(#lgo)" d="M18-18H79L72.5-7.5H18Z"/><path fill="url(#lgw)" d="M18-5H71L64.5 5H18Z"/><path fill="url(#lgo)" d="M18 7.5H63L56.5 18H18Z"/></g><path d="M28-16.5H75.5M28-3.6H67.8M28 9H59.8" stroke="#fff" stroke-width="1" opacity=".65"/>`)}
  <circle r="27.3" fill="#0c0d12"/><circle r="26" fill="url(#lgr)"/><circle r="23.4" fill="#0c0d12"/><circle r="22.4" fill="url(#lgd)"/>${helmet}`;

const hybrid = () => {
  const INK = '#170d3a', ink = w => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`, wide = (r, inn, k) => range(24).map(i => { const a = i * Math.PI / 12, q = i % 2 ? inn : r * (i % 4 ? .88 : 1); return `${n1(Math.sin(a) * q * 1.45)} ${n1(-Math.cos(a) * q * k)}`; }).join('L');
  const dots = range(7).flatMap(r => range(15).map(i => [(i - 7) * 5 + r % 2 * 2.5, (r - 3) * 5])).filter(([x, y]) => { const q = Math.hypot(x / 1.45, y); return q < 17.5 && q > 6; });
  return `<defs>${ball('lkb', [[0, '#b9a4ff'], [.35, '#7a58f5'], [.75, '#4a2cc4'], [1, '#2c1684']])}${fade('lky', [[0, '#fff27a'], [1, '#ffc928']])}</defs>
    ${pair(`<g ${ink(1.8)}><path fill="#ff4b52" d="M32-10 62-20 58-14 79-18 46-3 49-8 31-2Z"/><path fill="#3fd9ee" d="M33 1 60-2 57 2 79 4 52 9 54 5 33 7Z"/><path fill="#ff4b52" d="M30 9 52 12 49 15 69 22 42 21 45 17 27 15Z"/></g><path d="M36-9.5 56-16M38 2.3 54 .8" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".75"/>`)}
    <path fill="#ff8a2a" ${ink(2.4)} d="M${wide(28, 20, .92)}Z"/><path fill="url(#lky)" ${ink(1.4)} d="M${wide(22.5, 16.5, .92)}Z"/><path d="${dots.map(([x, y]) => `M${x} ${y}h.01`).join('')}" stroke="#ff9a2e" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M8-10Q11-19 18-17" ${ink(5)} fill="none"/><path d="M8-10Q11-19 18-17" stroke="#f6dfae" stroke-width="2.2" stroke-linecap="round" fill="none"/><path fill="#ff4b52" ${ink(1.2)} d="${burst(20.5, -17, 7.5, 3.2, 8)}"/><path fill="#fff6b0" d="${burst(20.5, -17, 4.2, 1.8, 8)}"/>
    <circle cx="-1" cy="4" r="15.5" fill="url(#lkb)" ${ink(2.6)}/><path fill="#c9ccef" ${ink(2)} d="M2.8-12.5 12-7.2 9.3-2.4 0-7.7Z"/><path d="M4-10.7 10.6-6.9" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M-12 2Q-11-5-5-8" stroke="#fff" stroke-width="3.2" stroke-linecap="round" fill="none"/><circle cx="-12" cy="7" r="1.6" fill="#fff"/><path d="M4 16Q11 13 12 6" stroke="#9f86ff" stroke-width="1.8" stroke-linecap="round" fill="none"/>`;
};

const jazz = () => {
  const note = 'M46-4V-20.5L60-24V-7.5', black = [1, 2, 4, 5, 6, 8, 9, 11].map(i => -75.5 + i * 12);
  return `<defs>${fade('ljb', GOLD.map(([o, c], i) => [o, ['#fff0c8', '#edc07a', '#c08a42', '#8a5a24'][i]]))}${fade('ljk', [[0, '#d9c49c'], [.14, '#fffaf0'], [.82, '#f3e6cb'], [1, '#c8b083']])}<radialGradient id="ljv" cx=".5" cy="1" r="1"><stop offset=".3" stop-color="#3a302e"/><stop offset=".75" stop-color="#191314"/><stop offset="1" stop-color="#0a0708"/></radialGradient></defs>
    <path fill="url(#ljv)" stroke="#0a0506" stroke-width="4" d="M-29 5A29 29 0 0 1 29 5Z"/><path fill="url(#ljv)" stroke="url(#ljb)" stroke-width="1.8" d="M-29 5A29 29 0 0 1 29 5Z"/><path fill="#fff" opacity=".17" d="M0 5-21-14A28 28 0 0 1-12-20.5ZM0 5 20-15A28 28 0 0 0 24.5-9.5Z"/>${[25, 22, 19, 16].map(r => lines(`M${-r} 5A${r} ${r} 0 0 1 ${r} 5`, '#e2b36c', .6, 'opacity=".4"')).join('')}<path fill="#c4503f" stroke="#3a0f0c" stroke-width="1" d="M-11 5A11 11 0 0 1 11 5Z"/><path d="M-8 4A8 8 0 0 1 0-4" stroke="#ffb49a" stroke-width="1.1" fill="none" opacity=".8"/><circle cy="2.5" r="1.9" fill="#0a0708"/>
    <path fill="url(#ljb)" stroke="#0a0506" stroke-width="1.6" stroke-linejoin="round" d="M-77 4H77V27.2H-77Z"/><path fill="#8e2a28" d="M-74 6H74V8H-74Z"/><path fill="url(#ljk)" d="M-74 8H74V25H-74Z"/><path d="${range(11).map(i => `M${-60 + i * 12} 8V25`).join('')}" stroke="#8d6d3e" stroke-width="1"/>
    <path fill="#120c0d" d="${black.map(x => `M${x} 8h7v9.5q0 1.5-1.5 1.5h-4q-1.5 0-1.5-1.5z`).join('')}"/><path d="${black.map(x => `M${x + 1.8} 9V15.8`).join('')}" stroke="#7d6a62" stroke-width="1.2" stroke-linecap="round"/>
    ${pair(lines(note, '#0a0506', 5) + `<g stroke="#0a0506" stroke-width="2.6"><ellipse cx="42.3" cy="-3.8" rx="4.6" ry="3.3" transform="rotate(-18 42.3 -3.8)"/><ellipse cx="56.3" cy="-7.3" rx="4.6" ry="3.3" transform="rotate(-18 56.3 -7.3)"/></g>` + lines(note, '#edc07a', 2.2) + lines('M46-18.5 60-22', '#edc07a', 3) + `<g fill="url(#ljb)"><ellipse cx="42.3" cy="-3.8" rx="4.6" ry="3.3" transform="rotate(-18 42.3 -3.8)"/><ellipse cx="56.3" cy="-7.3" rx="4.6" ry="3.3" transform="rotate(-18 56.3 -7.3)"/></g>`)}`;
};

// The blossom is js/themes.js's
const matilda = bloom => {
  const gum = (lit, shade) => `<path fill="${shade}" stroke="#1d3a33" stroke-width="1" stroke-linejoin="round" d="M0 0Q14-10 30-8 44-6 54 3 38 7 24 7 9 7 0 0Z"/><path fill="${lit}" d="M0 0Q14-10 30-8 44-6 54 3 34-2 20-2 8-2 0 0Z"/>${lines('M2 0Q20-3 50 2.5', '#f3d6c0', .9)}${lines('M14-1.8 21-6M25-2.2 33-6.5M18 .2 25 5M30 .2 38 4.5', shade, .7, 'opacity=".7"')}`;
  const nut = `<path d="M0-9V-5" stroke="#4b2a18" stroke-width="2.2" stroke-linecap="round"/><path fill="url(#lmn)" stroke="#3f2010" stroke-width="1.1" stroke-linejoin="round" d="M-5 5Q-7.5-2-3.3-5.5H3.3Q7.5-2 5 5Z"/><ellipse cy="5" rx="5" ry="1.9" fill="#5a3018" stroke="#3f2010" stroke-width=".9"/>`;
  return `<defs>${fade('lmn', [[0, '#e0a878'], [1, '#8a5230']], SIDE)}</defs>${pair(at(18, 7, 15, .95, gum('#9cceb0', '#5f957b')) + at(20, -6, -24, .88, gum('#8cc2a2', '#4f8670')) + at(20, 1, -6, 1.08, gum('#bfe6c8', '#77ad90')) + at(32, 17.5, 30, .85, nut) + at(41.5, 19.5, -8, .8, nut))}${bloom}`;
};

const mobile = () => {
  const felt = (d, c, edge, seam, more = '') => `<path fill="${c}" stroke="${edge}" stroke-width="1.5" stroke-linejoin="round" d="${d}"/>${lines(seam, '#fff8ea', .9, `stroke-dasharray="2.2 1.8" opacity=".95" ${more}`)}`, bead = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${c})" stroke="#5b3b22" stroke-width=".9"/>`;
  return `<defs>${fade('lbw', [[0, '#d9a877'], [.5, '#b17c4c'], [1, '#83552e']])}${ball('lbr', [[0, '#f3b09c'], [.5, '#d17460'], [1, '#a04a3a']])}${ball('lby', [[0, '#ffe2a0'], [.5, '#e5a945'], [1, '#b0741f']])}${ball('lbt', [[0, '#c5dcdb'], [.5, '#86aaac'], [1, '#527a7e']])}${ball('lbo', [[0, '#e6bd8e'], [1, '#98683c']])}</defs>
    ${lines('M0-25V-19M0-19-41-9M0-19 41-9M0-19-12-14M0-19 12-14', '#8d633c', 1.3)}${bead(0, -24, 3, 'lbo')}${bead(0, -18.5, 2.3, 'lbr')}
    <ellipse cy="-9" rx="45" ry="6.2" fill="none" stroke="#6f4726" stroke-width="4.6"/><path d="M-45-9A45 6.2 0 0 1 45-9" fill="none" stroke="#99683e" stroke-width="2.8"/><path d="M-45-9A45 6.2 0 0 0 45-9" fill="none" stroke="#5b3b22" stroke-width="5.6"/><path d="M-45-9A45 6.2 0 0 0 45-9" fill="none" stroke="url(#lbw)" stroke-width="4"/><path d="M-38-5.7Q0 1 38-5.7" fill="none" stroke="#f0c99c" stroke-width=".9" opacity=".8"/>
    ${lines('M-34-4V6M0-2.5V4M34-4V6M0-24Q-38-23-62-12V2M0-24Q38-23 62-12V2', '#8d633c', 1.2)}${bead(-34, .5, 2.3, 'lbt')}${bead(34, .5, 2.3, 'lby')}${bead(0, 1, 2.3, 'lbr')}
    ${felt(burst(-34, 15, 12.5, 6.3, 5), '#eab04a', '#8a5a18', burst(-34, 15, 9, 4.7, 5))}${felt('M4 3A12 12 0 1 0 12.5 20 10.5 10.5 0 0 1 4 3Z', '#7fa8ab', '#3f6468', 'M-.5 5.8A9.3 9.3 0 1 0 8 21')}${felt('M34 27.5Q21.5 18 23.5 10.5 27.5 4.5 34 10.5 40.5 4.5 44.5 10.5 46.5 18 34 27.5Z', '#d8806c', '#8a4234', 'M34 24.3Q24.8 17 26 11.7 29 8 34 13.8 39 8 42 11.7 43.2 17 34 24.3Z')}
    ${bead(-62, -12, 2.3, 'lbt')}${bead(62, -12, 2.3, 'lbr')}${bead(-62, 7, 7.2, 'lbr')}${bead(62, 7, 7.2, 'lby')}`;
};

const quilt = () => {
  const button = (x, c, edge, lit) => `<circle cx="${x}" cy="-8" r="10.7" fill="url(#${c})" stroke="${edge}" stroke-width="1.4"/><circle cx="${x}" cy="-8" r="7.3" fill="none" stroke="${edge}" stroke-width="1.1" opacity=".65"/><path d="M${x - 8.6}-11.5A9.2 9.2 0 0 1 ${x - 1}-17" fill="none" stroke="${lit}" stroke-width="1.4" stroke-linecap="round"/><g fill="${edge}">${[[-2.6, -10.6], [2.6, -10.6], [-2.6, -5.4], [2.6, -5.4]].map(([a, b]) => `<circle cx="${x + a}" cy="${b}" r="1.5"/>`).join('')}</g><path d="M${x - 2.6}-10.6 ${x + 2.6}-5.4M${x + 2.6}-10.6 ${x - 2.6}-5.4" stroke="#fff4dc" stroke-width="1.3" stroke-linecap="round"/>`;
  const seam = 'M22 17C32 26 42-2 53 8S70 20 77 6', end = (y, h) => `<path fill="url(#lqw)" stroke="#46230e" stroke-width="1.5" stroke-linejoin="round" d="M-16 ${y}Q0 ${y + 3.4} 16 ${y}V${y + h}Q0 ${y + h + 3.8}-16 ${y + h}Z"/>`;
  return `<defs>${fade('lqw', [[0, '#a5683a'], [.3, '#eebb85'], [1, '#8a5229']], SIDE)}${fade('lqt', [[0, '#b97616'], [.28, '#ffd777'], [.6, '#eaa935'], [1, '#a5660f']], SIDE)}${fade('lqn', [[0, '#ffffff'], [.5, '#cbd4e2'], [1, '#7d899e']])}${ball('lqa', [[0, '#8fe0d8'], [.5, '#3f9a94'], [1, '#226662']])}${ball('lqb', [[0, '#ffb3a8'], [.5, '#dd5b52'], [1, '#98302d']])}</defs>
    ${pair(lines(seam, '#4a1216', 3.6, 'stroke-dasharray="6 4" opacity=".55"') + lines(seam, '#f0675f', 2.2, 'stroke-dasharray="6 4"'))}${button(-57, 'lqa', '#123f3d', '#dcfffb')}${button(57, 'lqb', '#5c1517', '#ffe6e0')}
    <g transform="rotate(-38)"><path fill="url(#lqn)" stroke="#56637d" stroke-width="1" stroke-linejoin="round" d="M-39 0Q-38-3-33-3L42 0-33 3Q-38 3-39 0Z"/><path fill="#333d52" d="M-36 0Q-35-1-33-1H-29V1H-33Q-35 1-36 0Z"/></g>
    ${end(-25, 6)}<path fill="url(#lqt)" stroke="#6b3e08" stroke-width="1.4" stroke-linejoin="round" d="M-13-16.5Q0-13 13-16.5 15 1 13 17 0 20.5-13 17-15 1-13-16.5Z"/>${lines(range(8).map(i => `M-13 ${n1(-12.6 + i * 4)}Q0 ${n1(-7.6 + i * 4)} 13 ${n1(-14.3 + i * 4)}`).join(''), '#a8690f', 1, 'opacity=".75"')}${lines('M-8-11.5V14', '#fff3c4', 2.2, 'opacity=".55"')}${end(17, 6)}
    ${lines('M13 9Q25 12 20 21 16 27 26 26', '#6b3e08', 3.4)}${lines('M13 9Q25 12 20 21 16 27 26 26', '#f7be4e', 1.9)}<ellipse cy="-25" rx="16" ry="2.6" fill="#f6cfa0" stroke="#46230e" stroke-width="1.2"/><ellipse cy="-25" rx="4" ry="1" fill="#46230e"/>`;
};

const refined = () => {
  const on = (a, r, side = 0) => `${n1(Math.sin(a) * r + Math.cos(a) * side)} ${n1(20 - Math.cos(a) * r + Math.sin(a) * side)}`;
  // Each ray is a tapered bar in two faces, like cut brass
  const rays = range(17).map(i => { const a = (i - 8) * 10.8 * Math.PI / 180, far = i % 2 ? 36 : 45, w = i % 2 ? 1.3 : 2.3; return [`M${on(a, 20, -w * .45)}L${on(a, far, -w)} ${on(a, far + w, 0)} ${on(a, 20, 0)}Z`, `M${on(a, 20, 0)}L${on(a, far + w, 0)} ${on(a, far, w)} ${on(a, 20, w * .45)}Z`]; });
  const bar = (x, y, w, h) => `<path fill="url(#lrg)" d="M${x} ${y}H${x + w}L${x + w - h} ${y + h}H${x}Z"/>`;
  return `<defs>${fade('lrg', [[0, '#fff4cc'], [.45, '#f0c464'], [1, '#a9731f']])}${fade('lrd', [[0, '#1f4a6b'], [1, '#0c1e38']])}</defs>
    <path fill="#ffeeb8" d="${rays.map(r => r[0]).join('')}"/><path fill="#c58a30" d="${rays.map(r => r[1]).join('')}"/>
    <path fill="url(#lrg)" d="M-17 20A17 17 0 0 1 17 20Z"/><path fill="url(#lrd)" d="M-14.6 20A14.6 14.6 0 0 1 14.6 20Z"/><path fill="url(#lrg)" d="${range(5).map(i => { const a = (i - 2) * .56; return `M0 20L${on(a - .17, 12.6)}A12.6 12.6 0 0 1 ${on(a + .17, 12.6)}Z`; }).join('')}"/>
    ${pair(bar(17, 19, 61, 2.8) + bar(50, 14, 22, 1.7) + bar(56, 10.3, 11, 1.4) + bar(24, 23.8, 38, 1.7))}<path fill="url(#lrg)" d="M-19 19H19V21.8H-19Z"/><path fill="#fff3c8" d="M0 12.5-6 20.4H0Z"/><path fill="#dba243" d="M0 12.5 6 20.4H0Z"/><path fill="#c58a30" d="M0 28-6 20.4H0Z"/><path fill="#94611a" d="M0 28 6 20.4H0Z"/>`;
};

const sea = () => {
  // A scallop: seven ribs fanning up from the hinge, each ending in its own curve
  const at2 = (k, r) => { const a = k * .3; return [Math.sin(a) * r, 17 - Math.cos(a) * r]; }, far = k => 41 - Math.abs(k) * 2.3, say = ([x, y]) => `${n1(x)} ${n1(y)}`;
  const rim = range(7).map(i => `Q${say(at2(i - 3, far(i - 3) + 4.5))} ${say(at2(i - 2.5, far(i - 2.5)))}`).join(''), shell = `M0 18L${say(at2(-3.5, far(-3.5)))}${rim}Z`;
  const coral = 'M43 15Q44 2 36-5M43 7Q50 0 48-11M44 13Q55 7 57-3M38-3Q33-5 32-11M49-3Q55-9 54-16', wave = 'M24 19Q31 11 38 17T52 17T66 17T79 13', pop = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#dffaff" fill-opacity=".25" stroke="#effdff" stroke-width="1.1"/><circle cx="${x - r * .3}" cy="${y - r * .35}" r="${n1(r * .28)}" fill="#fff"/>`;
  return `<defs>${fade('lps', [[0, '#ffd3dc'], [.5, '#f58aa4'], [1, '#c4486e']])}${ball('lpp', [[0, '#ffffff'], [.55, '#efe4fb'], [1, '#a78fce']])}${fade('lpw', [[0, '#e9ffff'], [1, '#5ccfe0']])}</defs>
    ${pair(lines(coral, '#7a1f2c', 7.2) + lines(coral, '#ff7d6c', 4.8) + lines('M42.3 13Q43 2 35.5-5M47.3-3 47.3-10M53.5 2Q56 0 56.3-3', '#ffc9b8', 1.2, 'opacity=".9"') + lines(wave, '#0d5a78', 5) + lines(wave, 'url(#lpw)', 2.8) + lines('M32 25Q39 19 46 24T60 24T72 21', '#0d5a78', 3.8, 'opacity=".7"') + lines('M32 25Q39 19 46 24T60 24T72 21', '#9feaf2', 1.9) + pop(66, -8, 4) + pop(73, -17, 2.7) + pop(63, -20, 1.9))}
    <path fill="#e0708e" stroke="#7a1f44" stroke-width="1.8" stroke-linejoin="round" d="M-11 20 -8 13H8L11 20Q0 24-11 20Z"/><path fill="url(#lps)" stroke="#7a1f44" stroke-width="1.9" stroke-linejoin="round" d="${shell}"/>
    ${lines(range(6).map(i => `M${say(at2(i - 2.5, 8))}L${say(at2(i - 2.5, far(i - 2.5) - 1))}`).join(''), '#a83560', 1.5)}${lines(range(7).map(i => `M${say(at2(i - 3.12, 17))}L${say(at2(i - 3.08, far(i - 3) - 2))}`).join(''), '#fff', 1.5, 'opacity=".55"')}
    <circle cy="19.5" r="7" fill="url(#lpp)" stroke="#6d5596" stroke-width="1.3"/><circle cx="-2.3" cy="17" r="1.9" fill="#fff"/>`;
};

const space = () => {
  const ring = half => `<path d="M-71 0A71 13 0 0 ${half} 71 0" transform="rotate(-9)" fill="none" stroke`, star = (x, y, r) => burst(x, y, r, r * .2, 4);
  return `<defs>${fade('lxb', [[0, '#ffffff'], [.5, '#e8edfb'], [1, '#96a3cc']], SIDE)}${fade('lxr', [[0, '#ff7d6a'], [1, '#b8202c']], SIDE)}${ball('lxw', [[0, '#d5f5ff'], [.5, '#3fb2ee'], [1, '#14568f']])}${fade('lxf', [[0, '#fff6c0'], [.5, '#ffb52e'], [1, '#f0501e']])}${ball('lxp', [[0, '#ffd09a'], [.5, '#ef8a4c'], [1, '#a2431f']])}${ball('lxm', [[0, '#ffffff'], [.6, '#cdd7ef'], [1, '#8493bd']])}<clipPath id="lxc"><circle cx="-60" cy="9" r="10"/></clipPath></defs>
    ${ring(1)}="#2f6fc9" stroke-width="2"/>
    <g transform="rotate(40)"><path fill="url(#lxf)" stroke="#7a1f10" stroke-width="1.2" stroke-linejoin="round" d="M-6.5 15Q-9 24 0 32.5 9 24 6.5 15Z"/><path fill="#fffbe2" d="M-3 15Q-4 21 0 26 4 21 3 15Z"/><g fill="url(#lxr)" stroke="#1b2350" stroke-width="1.5" stroke-linejoin="round"><path d="M-9.5 0Q-20 8-18.5 19-13 14-8 14.5Z"/><path d="M9.5 0Q20 8 18.5 19 13 14 8 14.5Z"/></g><path fill="url(#lxb)" stroke="#1b2350" stroke-width="1.7" stroke-linejoin="round" d="M0-28Q13-15 11 4 10.5 10 8 16H-8Q-10.5 10-11 4-13-15 0-28Z"/><path fill="url(#lxr)" stroke="#1b2350" stroke-width="1.3" stroke-linejoin="round" d="M0-28Q7-21 9.3-13 0-10-9.3-13-7-21 0-28Z"/><path d="M-9.8 9.5Q0 12 9.8 9.5" stroke="#7d8bb8" stroke-width="1.3" fill="none"/><path d="M-7.5-9Q-8.8 0-7.5 6" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/><path fill="#c02a34" stroke="#1b2350" stroke-width="1.2" stroke-linejoin="round" d="M-1.8 7H1.8L1.2 20H-1.2Z"/><circle cy="-2.5" r="6" fill="#56639a" stroke="#1b2350" stroke-width="1.2"/><circle cy="-2.5" r="4.2" fill="url(#lxw)"/><path d="M-2.6-3.5Q-2-5.3 0-5.7" stroke="#fff" stroke-width="1.2" stroke-linecap="round" fill="none"/></g>
    ${ring(0)}="#071634" stroke-width="5" opacity=".6"/>${ring(0)}="#7fc6ff" stroke-width="2.6"/>
    <circle cx="-60" cy="9" r="10" fill="url(#lxp)" stroke="#5a1f0e" stroke-width="1.3"/><g clip-path="url(#lxc)" fill="none" stroke="#a8481f" opacity=".75"><path stroke-width="2.6" d="M-72 6Q-60 10.5-48 6"/><path stroke-width="1.6" d="M-72 12Q-60 16.5-48 12M-72 1.5Q-60 5-48 1.5"/></g><path d="M-67 4.5Q-64.5.8-60.5.8" stroke="#fff0d8" stroke-width="1.4" stroke-linecap="round" fill="none"/>
    <circle cx="59" cy="-9.5" r="7" fill="url(#lxm)" stroke="#39466f" stroke-width="1.2"/><g fill="#98a6cd"><circle cx="57" cy="-7" r="1.6"/><circle cx="61.5" cy="-11" r="1.2"/><circle cx="62" cy="-6.3" r="1"/></g>
    <path fill="#ffe27a" d="${star(37, -20, 6)}${star(-37, -18, 5)}${star(40, 18, 4.2)}"/><path fill="#fff" d="${star(-22, 22, 3)}${star(72, 6, 2.6)}${star(-70, -14, 2.6)}"/>`;
};

const once = make => { let made; return piece => (made ??= make(piece)); };
export const LOGOS = Object.fromEntries(Object.entries({ castle, code, coffee, contemporary, footy, forest, gridiron, hybrid, jazz, matilda, mobile, quilt, refined, sea, space }).map(([id, make]) => [id, once(make)]));
