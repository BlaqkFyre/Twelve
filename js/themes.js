// The nine looks. Colours live in css/themes.css; this file draws the scenery, tile backs and small motifs.

// The id is what's saved on each device, so names can change freely but ids can't.
export const THEMES = [
  { id: 'refined', name: 'Black Tie', note: 'Navy and warm gold', bar: '#0b1626' },
  { id: 'hybrid', name: 'Colour Riot', note: 'Bold and bright', bar: '#101436' },
  { id: 'contemporary', name: 'Neon Nights', note: 'Dark with city glow', bar: '#0a0820' },
  { id: 'space', name: 'Space Cadet', note: 'Rockets and moons', bar: '#0d0b2a' },
  { id: 'sea', name: 'Seas the Day', note: 'Underwater kingdom', bar: '#0a4a63' },
  { id: 'forest', name: 'Elf and Safety', note: 'Enchanted woodland', bar: '#0d1f14' },
  { id: 'castle', name: 'Knight Shift', note: 'Stone, steel and banners', bar: '#1a1c2c' },
  { id: 'snow', name: 'Snow Way!', note: 'Bright winter day', bar: '#8cc4ee' },
  { id: 'christmas', name: 'Sleigh All Day', note: 'Midnight and fairy lights', bar: '#0a1530' },
];

const range = n => Array.from({ length: n }, (_, i) => i);
// Fixed scatter for decoration, so the scenery looks the same every time
const spot = (i, k, size) => ((i * k * 9301 + 49297 * (k + i)) % 7919) / 7919 * size;
const spin = (n, cx, cy, shape) => range(n).map(i => `<g transform="rotate(${360 / n * i} ${cx} ${cy})">${shape}</g>`).join('');

const flake = (cx, cy, r, w) => `<g fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${spin(6, cx, cy,
  `<path d="M${cx} ${cy}V${cy - r}M${cx - r * .24} ${cy - r * .92}L${cx} ${cy - r * .68}L${cx + r * .24} ${cy - r * .92}M${cx - r * .26} ${cy - r * .62}L${cx} ${cy - r * .38}L${cx + r * .26} ${cy - r * .62}"/>`)}</g>`;
const twelve = (y, size) => `<text x="50" y="${y}" text-anchor="middle" font-size="${size}" fill="currentColor" class="num">12</text>`;
const crown = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" fill="currentColor" d="M-20 12 -24-12-11-2 0-19 11-2 24-12 20 12ZM-20 15H20V20H-20Z"/>`;

const ROCKET = '<path fill="#ff9d3c" d="M14 28H26L20 39Z"/><path fill="#ffe27a" d="M17 28H23L20 34Z"/><path fill="#e2443f" d="M12 17 4 29 13 28ZM28 17 36 29 27 28Z"/><path fill="#f3f5ff" stroke="#5c6594" stroke-width="1" d="M20 2Q31 12 28 28H12Q9 12 20 2Z"/><path fill="#e2443f" d="M20 2Q25 6.5 27 11H13Q15 6.5 20 2Z"/><circle cx="20" cy="18" r="4.3" fill="#46b4ea" stroke="#5c6594" stroke-width="1.5"/>';

const corners = '<g fill="none" stroke="currentColor" stroke-width="1.2" opacity=".75"><rect x="6" y="6" width="88" height="96" rx="6"/><path d="M6 20Q18 18 20 6M94 20Q82 18 80 6M6 88Q18 90 20 102M94 88Q82 90 80 102"/></g>';
const BACKS = {
  refined: corners + spin(36, 50, 54, '<path d="M50 24v7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>') + '<circle cx="50" cy="54" r="18" fill="none" stroke="currentColor" stroke-width="1.4"/>' + twelve(62, 23),
  contemporary: '<rect x="7" y="7" width="86" height="94" rx="9" fill="none" stroke="currentColor" opacity=".4"/><circle cx="50" cy="54" r="29" fill="none" stroke="var(--p2)" stroke-width="2.4" stroke-dasharray="120 63" transform="rotate(20 50 54)"/><circle cx="50" cy="54" r="24" fill="none" stroke="var(--p1)" stroke-width="1.6" stroke-dasharray="90 61" transform="rotate(190 50 54)"/>' + twelve(62, 23),
  forest: `<path d="M8 26H92M8 54H30M70 54H92M8 82H92" stroke="#000" opacity=".25" stroke-width="1.5"/>${spin(16, 50, 54, '<path d="M50 27q6-8 2-14-8 5-2 14" fill="#9cc56a"/>')}<circle cx="50" cy="54" r="26" fill="none" stroke="#7fa653" stroke-width="1.5"/>${twelve(62, 23)}`,
  castle: `<path d="M7 7H93V83L50 101 7 83Z" fill="none" stroke="currentColor" stroke-width="2"/>${crown(50, 48, 1.05)}`,
  snow: corners + flake(50, 54, 31, 3),
};
BACKS.space = `<rect x="7" y="7" width="86" height="94" rx="9" fill="none" stroke="currentColor" opacity=".45"/><g fill="none" stroke="currentColor" stroke-width="1.3" opacity=".7"><ellipse cx="50" cy="54" rx="38" ry="15" transform="rotate(-28 50 54)"/><ellipse cx="50" cy="54" rx="38" ry="15" transform="rotate(38 50 54)" stroke-dasharray="3 4"/></g><g fill="#ffe27a"><circle cx="20" cy="22" r="1.8"/><circle cx="80" cy="26" r="1.3"/><circle cx="24" cy="88" r="1.3"/><circle cx="77" cy="89" r="1.9"/><circle cx="50" cy="17" r="1.2"/></g><g transform="rotate(32 50 54) translate(24 27) scale(1.3)">${ROCKET}</g>`;
BACKS.sea = corners + '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M43 78H57L60 71Q82 58 78 41 73 37 68 39 65 27 57 29 50 20 43 29 35 27 32 39 27 37 22 41 18 58 40 71Z"/><path d="M50 70V31M45.5 70 33 41M54.5 70 67 41M41.5 69 24 47M58.5 69 76 47"/><path d="M26 89q6-5 12 0t12 0 12 0 12 0" opacity=".7"/></g>';
BACKS.hybrid = BACKS.refined;
BACKS.christmas = BACKS.snow;
export const backArt = id => `<svg viewBox="0 0 100 108" preserveAspectRatio="none" aria-hidden="true">${BACKS[id]}</svg>`;

const PINE = '<path fill="#2f6b57" d="M20 3 29 15H25L33 26H7L15 15H11Z"/><path fill="#6b4a2c" d="M18 26h4v6h-4z"/>';
const HOLLY = '<path fill="#2c6e3f" d="M19 22Q14 10 4 12q2 5 0 9 8 5 15 1M21 22Q26 10 36 12q-2 5 0 9-8 5-15 1"/><g fill="#c9252d"><circle cx="16.5" cy="24" r="4.2"/><circle cx="24" cy="24" r="4.2"/><circle cx="20" cy="30" r="4.2"/></g>';
const STAR = '<path fill="#d99a1c" d="M20 3 25 14 37 15 28 23 31 35 20 28 9 35 12 23 3 15 15 14Z"/>';
const GIFT = '<path fill="#b9232b" d="M6 15H34V34H6Z"/><path fill="#e8bb55" d="M18 15h4v19h-4zM4 11H36v5H4zM20 11Q10 0 9 7q1 4 11 4 10 0 11-4Q30 0 20 11"/>';
const LEAF = '<path fill="#5f8f3a" d="M5 34Q3 10 34 5 34 34 9 31Z"/><path d="M5 35Q14 21 28 11" stroke="#38591f" stroke-width="1.5" fill="none"/>';
const PLANET = '<circle cx="20" cy="20" r="10.5" fill="#e58a4e"/><path d="M11 16Q20 20 29.5 15M10 22Q20 26 30 21" stroke="#b85f2e" stroke-width="2" fill="none"/><path d="M11 23.5Q1 30 4 31.5 12 33 27 24.5 39 16 36 11.5 33 9 27.5 12.5" fill="none" stroke="#6a55c8" stroke-width="2.6" stroke-linecap="round"/>';
const MOON = '<circle cx="20" cy="20" r="13" fill="#aeb6cf"/><g fill="#8790b0"><circle cx="15" cy="15" r="3.5"/><circle cx="25" cy="22" r="4.5"/><circle cx="15" cy="26" r="2.2"/><circle cx="25" cy="12" r="1.8"/></g>';
const UFO = '<path fill="#7fd6f2" d="M11 19Q12 8 20 8T29 19Z"/><ellipse cx="20" cy="22" rx="17" ry="6.5" fill="#59608f"/><g fill="#ffe27a"><circle cx="9" cy="22" r="1.8"/><circle cx="16.5" cy="24.5" r="1.8"/><circle cx="24" cy="24.5" r="1.8"/><circle cx="31" cy="22" r="1.8"/></g>';
const SHELL = '<path fill="#f29bb0" stroke="#b8506c" stroke-width="1.5" stroke-linejoin="round" d="M16 34H24L26 30Q37 23 35 14 32 12 30 13 28 7 24 8 20 3 16 8 12 7 10 13 8 12 5 14 3 23 14 30Z"/><path d="M20 30V9M17.5 30 11 14M22.5 30 29 14" stroke="#b8506c" stroke-width="1.5" stroke-linecap="round"/>';
const PEARL = '<circle cx="20" cy="20" r="12" fill="#fdf6ff" stroke="#9fb4cc" stroke-width="1.5"/><path d="M12.5 21Q12.5 13 19 12.5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M27.5 20Q27 27 20.5 28" stroke="#cdb4e2" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
const FISH = '<path fill="#f08a2c" d="M4 20Q13 8 27 18L36 11Q33 20 36 29L27 22Q13 32 4 20Z"/><path d="M15 13.5Q18 20 15 26.5M21.5 15Q24 20 21.5 25" stroke="#fff" stroke-width="2.4" fill="none"/><circle cx="10" cy="18.5" r="1.7" fill="#17303c"/>';
const STARFISH = '<path fill="#f0a93a" stroke="#f0a93a" stroke-width="5" stroke-linejoin="round" d="M20 6 23.5 16 34 16.5 25.5 22.5 29 33 20 26.5 11 33 14.5 22.5 6 16.5 16.5 16Z"/><g fill="#c4761a"><circle cx="20" cy="21" r="1.5"/><circle cx="20" cy="13" r="1.2"/><circle cx="27" cy="18.5" r="1.2"/><circle cx="13" cy="18.5" r="1.2"/><circle cx="16" cy="27" r="1.2"/><circle cx="24" cy="27" r="1.2"/></g>';
const CRAB = '<path d="M10 24 4 29M11 28 7 34M30 24 36 29M29 28 33 34M12 19 8 13M28 19 32 13M16 17V12M24 17V12" stroke="#c23a35" stroke-width="2.4" stroke-linecap="round"/><path fill="#c23a35" d="M8 14Q1 12 4 4L8 8 11 4Q14 11 8 14ZM32 14Q39 12 36 4L32 8 29 4Q26 11 32 14Z"/><ellipse cx="20" cy="24" rx="12" ry="8.5" fill="#e2564c"/><g fill="#fff"><circle cx="16" cy="11.5" r="2.4"/><circle cx="24" cy="11.5" r="2.4"/></g><g fill="#17303c"><circle cx="16" cy="11.5" r="1.1"/><circle cx="24" cy="11.5" r="1.1"/></g>';
const MOTIFS = {
  space: { neg: ROCKET, zero: MOON, low: PLANET, mid: STAR, high: UFO },
  sea: { neg: PEARL, zero: SHELL, low: FISH, mid: STARFISH, high: CRAB },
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
    space: `<g transform="rotate(40 60 21) translate(40 1)">${ROCKET}</g>`,
    sea: `<g transform="translate(40 2)">${SHELL}</g>`,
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

// Bubbles drift up; the same slow loop as falling snow, run backwards
const bubbles = n => range(n).map(i => `<circle class="fall rise" cx="${spot(i, 7, 1600)}" cy="${spot(i, 11, 900)}" r="${3 + i % 4 * 2}" fill="#fff" fill-opacity=".12" stroke="#dffaff" stroke-width="1.5" opacity="${.4 + i % 3 * .15}" style="animation-delay:${-i * 1.9}s;animation-duration:${16 + i % 5 * 4}s"/>`).join('');
// Waving from the moon, in the gap between the two piles
const astronaut = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="62" rx="34" ry="6" fill="#000" opacity=".25"/><rect x="-25" y="-14" width="50" height="46" rx="10" fill="#8d97bd"/>
  <g stroke="#e8ecfb" stroke-width="15" stroke-linecap="round" fill="none"><path d="M-9 32V52M9 32V52M-18-2-33 16M18-2 36-24"/></g><path d="M-17 58H-3M3 58H17" stroke="#8d97bd" stroke-width="9" stroke-linecap="round"/><rect x="-20" y="-14" width="40" height="50" rx="14" fill="#f6f8ff"/>
  <rect x="-10" y="6" width="20" height="13" rx="3" fill="#59608f"/><circle cx="-4" cy="12.5" r="2.5" fill="#ff7a4d"/><circle cx="4" cy="12.5" r="2.5" fill="#6fe39a"/><circle cx="0" cy="-34" r="27" fill="#f6f8ff"/><rect x="-19" y="-49" width="38" height="29" rx="14" fill="#1d2a5c"/><path d="M-12-37Q-10-44-2-44" stroke="#9fd8ff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M36-24V-32" stroke="#e8ecfb" stroke-width="13" stroke-linecap="round"/></g>`;

const SCENES = {
  space: () => {
    const crater = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .32}" fill="#5f6590"/><ellipse cx="${x}" cy="${y + r * .07}" rx="${r * .84}" ry="${r * .23}" fill="#7d84ae"/>`;
    return `<defs>${grad('a', [[0, '#0b0a26'], [.5, '#1b1450'], [1, '#33206b']])}${grad('p', [[0, '#ffc27a'], [1, '#c4503f']])}${grad('m', [[0, '#a7aed0'], [1, '#565c88']])}${glow('g', '#7a3fd6')}${glow('h', '#1f7fd0')}</defs>${fill('a')}
      <circle cx="560" cy="300" r="430" fill="url(#g)" opacity=".5"/><circle cx="1120" cy="560" r="460" fill="url(#h)" opacity=".38"/><circle cx="180" cy="640" r="340" fill="url(#h)" opacity=".3"/>
      ${range(150).map(i => `<circle ${i % 6 ? '' : `class="firefly" style="animation-delay:${-i * .37}s"`} cx="${spot(i, 5, 1600)}" cy="${spot(i, 9, 760)}" r="${.9 + i % 4 * .6}" fill="${i % 7 ? '#fff' : '#ffe08a'}" opacity="${.45 + i % 3 * .25}"/>`).join('')}
      <g transform="translate(985 82) scale(.72) translate(-985 -92)"><circle cx="985" cy="92" r="62" fill="url(#p)"/><path d="M930 72Q985 92 1040 66M925 104Q985 126 1045 100" stroke="#a83f35" stroke-width="7" opacity=".5" fill="none"/><path d="M933 118Q868 158 884 166 930 176 1010 130 1098 80 1086 58 1070 50 1034 66" fill="none" stroke="#d9c8ff" stroke-width="10" stroke-linecap="round" opacity=".85"/></g>
      <circle cx="1390" cy="250" r="105" fill="#2f8fd8"/><path fill="#5fc487" d="M1330 180q40-24 60 4 6 30-26 34 4 34-24 26-34-20-10-64M1410 260q46-20 70 6-2 44-34 70-34-6-24-36-26-16-12-40"/><circle cx="1390" cy="250" r="105" fill="none" stroke="#bfe6ff" stroke-width="5" opacity=".4"/>
      <g transform="translate(330 330) rotate(38) scale(5.2) translate(-20 -20)">${ROCKET}</g><path d="M175 520Q90 640 40 790" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity=".12" fill="none"/><g transform="translate(596 96) rotate(35) scale(1.5) translate(-20 -20)">${ROCKET}</g>
      <path fill="#474c78" d="M0 760Q220 690 460 745T900 735 1300 720 1600 760V900H0Z"/><path fill="url(#m)" d="M0 830Q400 760 800 790T1600 815V900H0Z"/>${[[130, 860, 60], [420, 838, 44], [660, 872, 34], [935, 850, 30], [1010, 884, 36], [1180, 850, 58], [1460, 870, 48]].map(c => crater(...c)).join('')}
      ${astronaut(800, 790, .82)}`;
  },
  sea: () => {
    const spire = (x, y, w, h, c, lit = true) => `<path fill="${c}" d="M${x - w} ${y}V${y - h}Q${x - w} ${y - h - w * 1.1} ${x} ${y - h - w * 1.9} ${x + w} ${y - h - w * 1.1} ${x + w} ${y - h}V${y}Z"/>${lit ? `<circle cx="${x}" cy="${y - h - w * 2.05}" r="${w * .17}" fill="#ffe3a1"/><path fill="#ffe3a1" opacity=".8" d="M${x - w * .24} ${y - h + w * .9}v${-w * .5}q${w * .24} ${-w * .4} ${w * .48} 0v${w * .5}z"/>` : ''}`;
    const weed = (x, y, h, c) => `<path d="M${x} ${y}q${-h * .16} ${-h * .25} 0 ${-h * .5}t0 ${-h * .5}" stroke="${c}" stroke-width="${h * .08}" stroke-linecap="round" fill="none"/>`;
    const coral = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${c}" stroke-width="13" stroke-linecap="round" fill="none"><path d="M0 0V-78M0-24Q-30-30-32-62M0-36Q30-42 32-76M-28-46Q-48-50-50-70M29-56Q48-58 52-78"/></g>`;
    const swim = (x, y, s, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${FISH}</g>`;
    return `<defs>${grad('a', [[0, '#2fa9c4'], [.35, '#12708f'], [.75, '#0b4462'], [1, '#08304a']])}${grad('ray', [[0, '#d6fbff', .34], [1, '#d6fbff', 0]])}${glow('g', '#7ff0e0')}</defs>${fill('a')}
      <path fill="url(#ray)" d="M560 0H650L520 760H330ZM760 0H830L880 700H730ZM980 0H1060L1290 760H1110ZM240 0H300L120 640H0ZM1330 0H1390L1600 560V700Z"/>
      <circle cx="800" cy="520" r="420" fill="url(#g)" opacity=".28"/>
      <path fill="#0f5c78" d="M0 640Q300 560 620 620T1200 600 1600 640V900H0Z"/>
      ${[[250, 690, 34, 170], [340, 690, 46, 250], [430, 690, 32, 150], [600, 690, 30, 330, false], [672, 690, 38, 420, false], [928, 690, 38, 440, false], [1002, 690, 30, 320, false], [1170, 690, 34, 180], [1262, 690, 48, 270], [1350, 690, 32, 160]].map(([x, y, w, h, lit]) => spire(x, y, w, h, '#17809a', lit)).join('')}<path fill="#136f89" d="M205 900V620${'q20-34 40 0'.repeat(30)}V900Z"/>${[[740, 700, 28, 120], [860, 700, 28, 120], [800, 700, 44, 160]].map(t => spire(...t, '#1c93ab', false)).join('')}
      ${[[520, 180, 1.3], [470, 230, .9], [590, 250, .8], [180, 300, 1.7], [90, 380, 1.1]].map(f => swim(...f, true)).join('')}${[[1000, 215, 1.1], [1075, 170, .8], [1330, 260, 1.8], [1460, 340, 1.2]].map(f => swim(...f, false)).join('')}
      <path fill="#a8895a" d="M0 800Q300 750 640 790T1240 780 1600 800V900H0Z"/><path fill="#8a6d45" d="M0 850Q500 810 900 856T1600 846V900H0Z"/>
      ${[[40, 840, 260], [90, 850, 180], [505, 830, 210], [556, 850, 150], [574, 860, 230], [1030, 850, 240], [1062, 860, 160], [1110, 840, 200], [1530, 850, 270], [1580, 850, 190]].map(([x, y, h], i) => weed(x, y, h, i % 2 ? '#2fa37a' : '#1f8468')).join('')}
      ${coral(200, 850, 1.3, '#f0647e')}${coral(400, 850, .9, '#f59a4a')}${coral(610, 872, .7, '#f0647e')}${coral(990, 874, .75, '#b06be0')}${coral(1200, 850, 1.2, '#f59a4a')}${coral(1400, 860, 1.4, '#f0647e')}
      <g transform="translate(800 822)"><path fill="#c9567a" d="M-50 6Q-46 40 0 42 46 40 50 6Z"/><path fill="#f29bb0" d="M-52 4Q-62-34-34-46-24-62-10-56 0-68 10-56 24-62 34-46 62-34 52 4Z"/><path d="M0 0V-54M-20 0-26-48M20 0 26-48M-38 0-48-28M38 0 48-28" stroke="#c9567a" stroke-width="3" stroke-linecap="round"/><path fill="#7a2f4c" d="M-50 4Q0-14 50 4 0 22-50 4Z"/><circle cx="0" cy="-3" r="13" fill="#fdf6ff"/><circle cx="-4" cy="-7" r="4" fill="#fff"/></g>
      ${bubbles(34)}`;
  },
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
