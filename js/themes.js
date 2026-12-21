// The seven looks. Colours live in css/themes.css; this file draws the scenery, tile backs and small motifs.

export const THEMES = [
  { id: 'refined', name: 'Refined', note: 'Navy and warm gold', bar: '#0b1626' },
  { id: 'hybrid', name: 'Premium Hybrid', note: 'Bold and colourful', bar: '#101436' },
  { id: 'contemporary', name: 'Contemporary', note: 'Dark with neon light', bar: '#0a0820' },
  { id: 'forest', name: 'Forest', note: 'Enchanted woodland', bar: '#0d1f14' },
  { id: 'castle', name: 'Castle Defender', note: 'Stone, steel and banners', bar: '#1a1c2c' },
  { id: 'snow', name: 'Snow Field', note: 'Bright winter day', bar: '#8cc4ee' },
  { id: 'christmas', name: 'Christmas', note: 'Midnight and fairy lights', bar: '#0a1530' },
];

const range = n => Array.from({ length: n }, (_, i) => i);
// Fixed scatter for decoration, so the scenery looks the same every time
const spot = (i, k, size) => ((i * k * 9301 + 49297 * (k + i)) % 7919) / 7919 * size;
const spin = (n, cx, cy, shape) => range(n).map(i => `<g transform="rotate(${360 / n * i} ${cx} ${cy})">${shape}</g>`).join('');

const flake = (cx, cy, r, w) => `<g fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${spin(6, cx, cy,
  `<path d="M${cx} ${cy}V${cy - r}M${cx - r * .24} ${cy - r * .92}L${cx} ${cy - r * .68}L${cx + r * .24} ${cy - r * .92}M${cx - r * .26} ${cy - r * .62}L${cx} ${cy - r * .38}L${cx + r * .26} ${cy - r * .62}"/>`)}</g>`;
const twelve = (y, size) => `<text x="50" y="${y}" text-anchor="middle" font-size="${size}" fill="currentColor" class="num">12</text>`;
const crown = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" fill="currentColor" d="M-20 12 -24-12-11-2 0-19 11-2 24-12 20 12ZM-20 15H20V20H-20Z"/>`;

const corners = '<g fill="none" stroke="currentColor" stroke-width="1.2" opacity=".75"><rect x="6" y="6" width="88" height="96" rx="6"/><path d="M6 20Q18 18 20 6M94 20Q82 18 80 6M6 88Q18 90 20 102M94 88Q82 90 80 102"/></g>';
const BACKS = {
  refined: corners + spin(36, 50, 54, '<path d="M50 24v7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>') + '<circle cx="50" cy="54" r="18" fill="none" stroke="currentColor" stroke-width="1.4"/>' + twelve(62, 23),
  contemporary: '<rect x="7" y="7" width="86" height="94" rx="9" fill="none" stroke="currentColor" opacity=".4"/><circle cx="50" cy="54" r="29" fill="none" stroke="var(--p2)" stroke-width="2.4" stroke-dasharray="120 63" transform="rotate(20 50 54)"/><circle cx="50" cy="54" r="24" fill="none" stroke="var(--p1)" stroke-width="1.6" stroke-dasharray="90 61" transform="rotate(190 50 54)"/>' + twelve(62, 23),
  forest: `<path d="M8 26H92M8 54H30M70 54H92M8 82H92" stroke="#000" opacity=".25" stroke-width="1.5"/>${spin(16, 50, 54, '<path d="M50 27q6-8 2-14-8 5-2 14" fill="#9cc56a"/>')}<circle cx="50" cy="54" r="26" fill="none" stroke="#7fa653" stroke-width="1.5"/>${twelve(62, 23)}`,
  castle: `<path d="M7 7H93V83L50 101 7 83Z" fill="none" stroke="currentColor" stroke-width="2"/>${crown(50, 48, 1.05)}`,
  snow: corners + flake(50, 54, 31, 3),
};
BACKS.hybrid = BACKS.refined;
BACKS.christmas = BACKS.snow;
export const backArt = id => `<svg viewBox="0 0 100 108" preserveAspectRatio="none" aria-hidden="true">${BACKS[id]}</svg>`;

/* ---------- Little pictures in the corner of a tile ---------- */

const PINE = '<path fill="#2f6b57" d="M20 3 29 15H25L33 26H7L15 15H11Z"/><path fill="#6b4a2c" d="M18 26h4v6h-4z"/>';
const HOLLY = '<path fill="#2c6e3f" d="M19 22Q14 10 4 12q2 5 0 9 8 5 15 1M21 22Q26 10 36 12q-2 5 0 9-8 5-15 1"/><g fill="#c9252d"><circle cx="16.5" cy="24" r="4.2"/><circle cx="24" cy="24" r="4.2"/><circle cx="20" cy="30" r="4.2"/></g>';
const STAR = '<path fill="#d99a1c" d="M20 3 25 14 37 15 28 23 31 35 20 28 9 35 12 23 3 15 15 14Z"/>';
const GIFT = '<path fill="#b9232b" d="M6 15H34V34H6Z"/><path fill="#e8bb55" d="M18 15h4v19h-4zM4 11H36v5H4zM20 11Q10 0 9 7q1 4 11 4 10 0 11-4Q30 0 20 11"/>';
const LEAF = '<path fill="#5f8f3a" d="M5 34Q3 10 34 5 34 34 9 31Z"/><path d="M5 35Q14 21 28 11" stroke="#38591f" stroke-width="1.5" fill="none"/>';
const MOTIFS = {
  christmas: { neg: STAR, zero: GIFT, low: PINE, mid: HOLLY, high: HOLLY },
  snow: { neg: flake(20, 20, 15, 2.4), zero: flake(20, 20, 15, 2.4), low: PINE, mid: PINE, high: HOLLY },
  forest: { neg: LEAF, zero: LEAF, low: LEAF, mid: LEAF, high: LEAF },
};
export const motif = (id, group) => (MOTIFS[id] ? `<svg class="mot" viewBox="0 0 40 40" aria-hidden="true">${MOTIFS[id][group]}</svg>` : '');

/* ---------- Emblem above the name ---------- */

export function emblem(id) {
  const art = {
    forest: `<g transform="translate(40 4) scale(1)">${LEAF}</g><g transform="translate(80 4) scale(-1 1)">${LEAF}</g>`,
    castle: crown(60, 24, .8),
    snow: flake(60, 22, 17, 2.4),
    christmas: `<g transform="translate(40 2)">${STAR}</g>`,
    contemporary: '<path d="M22 38Q60-8 98 38" fill="none" stroke="var(--p1)" stroke-width="3" stroke-linecap="round"/><path d="M60 15Q82 17 98 38" fill="none" stroke="var(--p2)" stroke-width="3" stroke-linecap="round"/>',
  }[id] || range(13).map(i => `<path d="M60 4v10" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" transform="rotate(${(i - 6) * 12} 60 56)"/>`).join('');
  return `<svg class="emblem" viewBox="0 0 120 42" aria-hidden="true">${art}</svg>`;
}

/* ---------- Scenery. 1600 x 900: a phone sees roughly x 600-1000, a wide screen sees it all ---------- */

const pine = (x, y, h, c, snow) => {
  const w = h * .42;
  return range(3).map(i => {
    const top = y - h + i * h * .24, bot = top + h * .46, half = w * (.5 + i * .25);
    return `<path fill="${c}" d="M${x} ${top}L${x + half} ${bot}Q${x} ${bot + h * .07} ${x - half} ${bot}Z"/>${snow ? `<path fill="${snow}" d="M${x} ${top}L${x + half * .62} ${top + (bot - top) * .62}Q${x + half * .2} ${top + (bot - top) * .5} ${x} ${top + (bot - top) * .66}Q${x - half * .3} ${top + (bot - top) * .48} ${x - half * .62} ${top + (bot - top) * .62}Z"/>` : ''}`;
  }).join('');
};
const grad = (id, stops, vertical = true) => `<linearGradient id="${id}" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const glow = (id, c) => `<radialGradient id="${id}"><stop stop-color="${c}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const fill = id => `<rect width="1600" height="900" fill="url(#${id})"/>`;
const cabin = (x, y, s, wall, roof, light) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${wall}" d="M-60 0V-55L0-105 60-55V0Z"/><path fill="${roof}" d="M-76-46 0-116 76-46 66-38 0-98-66-38Z"/><path fill="${roof}" d="M28-118h16v26l-16-14z"/><g fill="${light}"><path d="M-42-40h24v24h-24zM18-40h24v24H18zM-10-34H10V0H-10zM-10-74H10v18H-10z"/></g></g>`;
const snowfall = n => range(n).map(i => `<circle class="fall" cx="${spot(i, 7, 1600)}" cy="${spot(i, 11, 900)}" r="${1.5 + i % 3}" fill="#fff" opacity="${.35 + i % 4 * .13}" style="animation-delay:${-i * 1.7}s;animation-duration:${14 + i % 5 * 4}s"/>`).join('');

const SCENES = {
  refined: () => `<defs>${grad('a', [[0, '#13263e'], [.5, '#0b1728'], [1, '#0a1422']])}${grad('b', [[0, '#e6b75c', .85], [.6, '#8f6a2c', .5], [1, '#8f6a2c', 0]])}${grad('c', [[0, '#2d6f7d', .75], [1, '#17364d', 0]])}</defs>${fill('a')}
    <path fill="url(#c)" d="M0 0H760Q610 170 640 420 460 560 0 520Z"/><path fill="url(#c)" opacity=".6" d="M1600 900H820Q1010 760 1000 520 1240 420 1600 470Z"/>
    <path fill="url(#b)" d="M700 0Q590 190 628 430 560 210 655 0ZM900 0Q1010 130 1002 330 1060 120 960 0Z"/>
    <path fill="url(#b)" opacity=".75" d="M596 640Q640 800 780 900H700Q590 800 596 640ZM1012 560Q1000 760 840 900H930Q1040 760 1012 560Z"/>
    <g fill="none" stroke="#e6b75c" stroke-opacity=".25"><path d="M0 700Q500 420 800 860T1600 640M0 740Q500 460 800 900M1600 120Q1200 320 960 0M0 160Q400 340 640 0"/></g>`,
  hybrid: () => `<defs>${grad('a', [[0, '#151a48'], [1, '#0c1030']])}</defs>${fill('a')}
    <path fill="#0fae9f" d="M0 0H730L650 150 610 330 0 620Z"/><path fill="#36c7a8" d="M560 0H700L620 190 560 260Z"/><path fill="#7cc65b" d="M0 200 600 120 560 380 0 560Z" opacity=".85"/><path fill="#f7a531" d="M0 430 610 270 600 420 0 760Z"/>
    <path fill="#ef4b2f" d="M860 0H1600V330L1010 260Z"/><path fill="#f9812a" d="M960 0H1300L1000 190Z"/><path fill="#c21f74" d="M1600 270 985 200 1010 420 1600 620Z"/><path fill="#6a2bc0" d="M1600 520 1000 370V540L1600 800Z"/>
    <path fill="#0f8fc0" d="M0 900V700L600 640 700 830 740 900Z"/><path fill="#17b5a5" d="M0 900 590 740 660 900Z"/><path fill="#e33b5c" d="M1600 900V690L1010 660 900 850 860 900Z"/><path fill="#f58a2c" d="M1600 900 1010 780 950 900Z"/>
    <ellipse cx="800" cy="450" rx="215" ry="470" fill="#0d1236"/><ellipse cx="800" cy="450" rx="250" ry="520" fill="#0d1236" opacity=".55"/>`,
  contemporary: () => {
    const lines = [['#29c4ff', 'M560 0Q700 240 600 520T760 900'], ['#a44bff', 'M1040 0Q900 220 1005 470T860 900'], ['#5b6bff', 'M0 620Q420 380 620 640T1100 860'], ['#d64bff', 'M1600 240Q1180 460 1010 250T640 40']];
    return `<defs>${grad('a', [[0, '#130c36'], [.5, '#090719'], [1, '#0c0a2a']])}${glow('g', '#3a2bd0')}${glow('h', '#0a7cc4')}</defs>${fill('a')}
      <circle cx="1040" cy="120" r="420" fill="url(#g)" opacity=".55"/><circle cx="560" cy="800" r="420" fill="url(#h)" opacity=".42"/>
      ${lines.map(([c, d]) => [[46, .05], [22, .09], [8, .2], [2, .9]].map(([w, o]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`).join('')).join('')}`;
  },
  forest: () => {
    const trunk = (x, w, c) => `<path fill="${c}" d="M${x - w} 900Q${x - w * .5} 500 ${x - w * .7} 0H${x + w * .7}Q${x + w * .5} 500 ${x + w * 1.1} 900Z"/>`;
    const leaves = (n, k, y0, h, c, r) => range(n).map(i => `<ellipse cx="${spot(i, k, 1600)}" cy="${y0 + spot(i, k + 4, h)}" rx="${r}" ry="${r * .5}" fill="${c}" transform="rotate(${i * 47 % 180} ${spot(i, k, 1600)} ${y0 + spot(i, k + 4, h)})"/>`).join('');
    return `<defs>${grad('a', [[0, '#3d6f47'], [.4, '#1c3f2a'], [1, '#0c1d13']])}${glow('g', '#d9f09a')}${grad('ray', [[0, '#e9ffb8', .28], [1, '#e9ffb8', 0]])}</defs>${fill('a')}
      <circle cx="800" cy="60" r="420" fill="url(#g)" opacity=".4"/>${[120, 330, 470, 660, 930, 1130, 1290, 1480].map((x, i) => trunk(x, 16 + i % 3 * 8, '#17321f')).join('')}
      <path fill="url(#ray)" d="M720 0H800L640 900H420ZM860 0H910L1120 900H960Z"/>${trunk(590, 34, '#241c12')}${trunk(1015, 38, '#241c12')}${trunk(240, 48, '#1d170f')}${trunk(1400, 52, '#1d170f')}
      ${leaves(120, 13, -20, 130, '#2f6a2f', 34)}${leaves(90, 17, -30, 90, '#5b9a3c', 26)}
      <path fill="#12281a" d="M0 800Q400 740 800 810T1600 780V900H0Z"/>${leaves(120, 19, 800, 110, '#2c5f2c', 30)}${leaves(60, 23, 830, 80, '#6aa544', 20)}
      ${range(26).map(i => `<circle class="firefly" cx="${spot(i, 29, 1600)}" cy="${150 + spot(i, 31, 650)}" r="3" fill="#f1ffab" style="animation-delay:${-i * .7}s"/>`).join('')}`;
  },
  castle: () => {
    const tower = (x, y, w, h, c) => `<path fill="${c}" d="M${x} ${y + h}V${y}h${w / 5}v10h${w / 5}V${y}h${w / 5}v10h${w / 5}V${y}h${w / 5}V${y + h}Z"/><path fill="#f6b04c" opacity=".85" d="M${x + w * .42} ${y + 34}h${w * .16}v18h-${w * .16}z"/>`;
    const flag = (x, y, c) => `<path stroke="#0c0d16" stroke-width="3" d="M${x} ${y}V${y - 46}"/><path fill="${c}" d="M${x} ${y - 46}l34 9-34 12Z"/>`;
    return `<defs>${grad('a', [[0, '#3c4f86'], [.24, '#8b6a86'], [.4, '#c98058'], [.55, '#4a3440'], [1, '#17151d']])}${glow('g', '#ffb04a')}</defs>${fill('a')}
      <g fill="#fff" opacity=".13"><ellipse cx="560" cy="90" rx="190" ry="24"/><ellipse cx="1080" cy="140" rx="230" ry="22"/><ellipse cx="260" cy="190" rx="200" ry="20"/></g>
      <path fill="#4d4660" d="M0 400 200 300 420 370 620 280 800 340 1000 270 1240 360 1440 290 1600 370V900H0Z"/>
      ${[[380, 200, 60, 300], [560, 230, 70, 280], [640, 150, 54, 340], [905, 140, 58, 340], [985, 220, 74, 280], [1180, 180, 64, 300]].map(t => tower(...t, '#2a2a3d')).join('')}<path fill="#232436" d="M330 330H1290V560H330Z"/>
      ${flag(667, 150, '#b7272f')}${flag(934, 140, '#2a56b0')}${flag(1212, 180, '#b7272f')}${flag(410, 200, '#2a56b0')}
      <path fill="#1c1a24" d="M0 540Q400 470 800 530T1600 500V900H0Z"/>
      ${[[610, 620], [990, 640], [300, 640], [1330, 620]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="120" fill="url(#g)" opacity=".5"/><path fill="#ffcf6b" d="M${x} ${y - 26}q14 18 0 30-14-12 0-30"/><path fill="#3b2b20" d="M${x - 4} ${y + 4}h8v70h-8z"/>`).join('')}`;
  },
  snow: () => `<defs>${grad('a', [[0, '#5fb0ea'], [.45, '#bfe2f8'], [1, '#eef7fd']])}${grad('m', [[0, '#ffffff'], [1, '#a9cbe6']])}${glow('g', '#ffc864')}</defs>${fill('a')}
    <g fill="#fff" opacity=".7"><ellipse cx="640" cy="110" rx="130" ry="26"/><ellipse cx="1040" cy="70" rx="180" ry="30"/><ellipse cx="260" cy="130" rx="200" ry="34"/></g>
    <path fill="url(#m)" d="M0 460 180 260 330 390 520 200 690 380 830 250 990 400 1160 180 1340 370 1480 270 1600 380V700H0Z"/><path fill="#7fabd0" opacity=".45" d="M520 200 600 285 560 330 620 420 690 380ZM1160 180 1250 275 1200 330 1270 400 1340 370ZM830 250 905 322 870 360 990 400Z"/>
    <path fill="#e4f1fb" d="M0 560Q400 470 800 540T1600 510V900H0Z"/>${[40, 150, 420, 520, 1090, 1240, 1500].map((x, i) => pine(x, 640 + i % 3 * 20, 210 + i % 3 * 50, '#3d7480', '#fff')).join('')}${pine(612, 640, 190, '#3d7480', '#fff')}${pine(1000, 620, 170, '#3d7480', '#fff')}
    <circle cx="1380" cy="600" r="130" fill="url(#g)" opacity=".5"/>${cabin(1380, 660, 1.3, '#8a5a34', '#fff', '#ffd27a')}
    <path fill="#f6fbff" d="M0 690Q300 620 700 700T1600 660V900H0Z"/><path fill="#fff" d="M0 800Q500 730 900 800T1600 780V900H0Z"/>${snowfall(40)}`,
  christmas: () => {
    const lights = range(33).map(i => { const x = i * 50, y = 868 + Math.sin(i * 1.1) * 10; return `<circle cx="${x}" cy="${y}" r="22" fill="url(#g)" opacity=".75"/><circle cx="${x}" cy="${y}" r="4.5" fill="#ffe7a8"/>`; }).join('');
    return `<defs>${grad('a', [[0, '#0b1738'], [.55, '#17305e'], [1, '#0c1a38']])}${glow('g', '#ffbe55')}</defs>${fill('a')}
      ${range(70).map(i => `<circle cx="${spot(i, 5, 1600)}" cy="${spot(i, 9, 420)}" r="${.8 + i % 3 * .6}" fill="#fff" opacity="${.4 + i % 3 * .2}"/>`).join('')}
      <path fill="#1d3a69" d="M0 560 240 420 480 530 760 400 1040 520 1300 410 1600 540V900H0Z"/>
      ${[[250, 690, 1.1], [660, 660, .62], [960, 664, .66], [1330, 690, 1.15]].map(([x, y, s]) => `<circle cx="${x}" cy="${y - 40}" r="${130 * s}" fill="url(#g)" opacity=".35"/>${cabin(x, y, s, '#3a2a35', '#dbe9f8', '#ffcb6b')}`).join('')}
      ${[60, 420, 520, 1110, 1200, 1530].map((x, i) => pine(x, 730, 230 + i % 3 * 50, '#17443d', '#c9dcf0')).join('')}${pine(800, 660, 130, '#17443d', '#c9dcf0')}
      <path fill="#cfe0f3" d="M0 700Q400 640 800 690T1600 680V900H0Z" opacity=".9"/><path fill="#9db9dc" d="M0 770Q500 710 900 770T1600 740V900H0Z" opacity=".6"/>
      ${range(110).map(i => { const x = spot(i, 37, 1600); return `<path stroke="${i % 2 ? '#1f5a3c' : '#2f7a4c'}" stroke-width="6" stroke-linecap="round" d="M${x} ${880 + i % 4 * 6}l${i % 2 ? 26 : -26} ${-26 - i % 5 * 5}"/>`; }).join('')}
      ${range(26).map(i => `<circle cx="${spot(i, 41, 1600)}" cy="${862 + i % 4 * 9}" r="6" fill="#c3262f"/>`).join('')}${lights}${snowfall(34)}`;
  },
};
export const scene = id => `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${SCENES[id]()}</svg>`;
