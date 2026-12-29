// The sixteen looks. Colours live in css/themes.css; this file draws the scenery, tile backs and small motifs.

// The id is what's saved on each device, so names can change freely but ids can't.
export const THEMES = [
  { id: 'refined', name: 'Swanky', note: 'Navy and warm gold', bar: '#0b1626' },
  { id: 'hybrid', name: 'Kaboom', note: 'Bold and bright', bar: '#101436' },
  { id: 'contemporary', name: 'Afterglow', note: 'Dark with city glow', bar: '#0a0820' },
  { id: 'space', name: 'Blastoff', note: 'Rockets and moons', bar: '#041226' },
  { id: 'sea', name: 'Mermazing', note: 'Underwater kingdom', bar: '#0a4a63' },
  { id: 'footy', name: 'Speccy', note: 'Footy on a sunny day', bar: '#1f66a8' },
  { id: 'gridiron', name: 'Touchdown', note: 'Gridiron under lights', bar: '#0a0c13' },
  { id: 'matilda', name: 'Matilda', note: 'Gum blossom bush', bar: '#2f5b7c' },
  { id: 'quilt', name: 'Sewperb', note: 'Patchwork and thread', bar: '#5a3029' },
  { id: 'code', name: 'Ctrlfreak', note: 'Late-night coding', bar: '#070d0a' },
  { id: 'pixel', name: 'Pixcellent', note: 'Run, jump and collect', bar: '#1f4fb4' },
  { id: 'coffee', name: 'Brewtiful', note: 'Corner café at dusk', bar: '#0f342c' },
  { id: 'forest', name: 'Elfish', note: 'Enchanted woodland', bar: '#0d1f14' },
  { id: 'castle', name: 'Castle Defender', note: 'Stone, steel and banners', bar: '#1a1c2c' },
  { id: 'snow', name: 'Brrrilliant', note: 'Bright winter day', bar: '#8cc4ee' },
  { id: 'christmas', name: 'Jingletastic', note: 'Midnight and fairy lights', bar: '#0a1530' },
];

const range = n => Array.from({ length: n }, (_, i) => i);
// Fixed scatter for decoration, so the scenery looks the same every time
const spot = (i, k, size) => ((i * k * 9301 + 49297 * (k + i)) % 7919) / 7919 * size;
const spin = (n, cx, cy, shape) => range(n).map(i => `<g transform="rotate(${360 / n * i} ${cx} ${cy})">${shape}</g>`).join('');

const flake = (cx, cy, r, w) => `<g fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${spin(6, cx, cy,
  `<path d="M${cx} ${cy}V${cy - r}M${cx - r * .24} ${cy - r * .92}L${cx} ${cy - r * .68}L${cx + r * .24} ${cy - r * .92}M${cx - r * .26} ${cy - r * .62}L${cx} ${cy - r * .38}L${cx + r * .26} ${cy - r * .62}"/>`)}</g>`;
const twelve = (y, size) => `<text x="50" y="${y}" text-anchor="middle" font-size="${size}" fill="currentColor" font-family="Palatino Linotype, Palatino, Book Antiqua, Noto Serif, serif" font-weight="700">12</text>`;
const crown = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" fill="currentColor" d="M-20 12 -24-12-11-2 0-19 11-2 24-12 20 12ZM-20 15H20V20H-20Z"/>`;

const ROCKET = '<path fill="#ff9d3c" d="M14 28H26L20 39Z"/><path fill="#ffe27a" d="M17 28H23L20 34Z"/><path fill="#e2443f" d="M12 17 4 29 13 28ZM28 17 36 29 27 28Z"/><path fill="#f3f5ff" stroke="#5c6594" stroke-width="1" d="M20 2Q31 12 28 28H12Q9 12 20 2Z"/><path fill="#e2443f" d="M20 2Q25 6.5 27 11H13Q15 6.5 20 2Z"/><circle cx="20" cy="18" r="4.3" fill="#46b4ea" stroke="#5c6594" stroke-width="1.5"/>';

const footy = (skin, dark, light, lace = '#fff') => `<g transform="rotate(35 20 20)"><ellipse cx="20" cy="20" rx="13" ry="17.5" fill="${skin}"/><path fill="#000" opacity=".16" d="M20 2.5Q33 5 33 20T20 37.5Q31 20 20 2.5Z"/><path d="M20 2.5V37.5M20 2.5Q7 20 20 37.5M20 2.5Q33 20 20 37.5" stroke="${dark}" stroke-width=".9" fill="none" opacity=".75"/><path d="M10.5 14Q12 8 15.5 5.5" stroke="${light}" stroke-width="2" stroke-linecap="round" fill="none"/><ellipse cx="20" cy="20" rx="13" ry="17.5" fill="none" stroke="${dark}" stroke-width="1.4"/><path d="M17.8 9.5H22.2M17.8 12.2H22.2M17.8 14.9H22.2M17.8 17.6H22.2" stroke="${lace}" stroke-width="1.5" stroke-linecap="round"/></g>`; // Australian football: rounded, seams end to end, a short lace near the top
// Flowering gum: a pom-pom of fine stamens with pollen on the tips, drawn as a few paths so it stays light
const blossom = (outer, inner) => {
  const ring = (n, r, turn) => range(n).map(i => { const a = (i / n + turn) * 2 * Math.PI, far = r + i % 3 * 1.2; return [Math.cos(a), Math.sin(a), far]; });
  const lines = pts => pts.map(([c, s, r]) => `M20 20L${(20 + c * r).toFixed(1)} ${(20 + s * r).toFixed(1)}`).join(''), tips = pts => pts.map(([c, s, r]) => `M${(20 + c * r).toFixed(1)} ${(20 + s * r).toFixed(1)}h.01`).join('');
  const big = ring(26, 14.5, 0), small = ring(17, 9, .02);
  return `<circle cx="20" cy="20" r="13.5" fill="${outer}" opacity=".45"/><g fill="none" stroke-linecap="round"><path d="${lines(big)}" stroke="${outer}" stroke-width="1.7"/><path d="${tips(big)}" stroke="#ffe08a" stroke-width="2.8"/><path d="${lines(small)}" stroke="${inner}" stroke-width="1.6"/><path d="${tips(small)}" stroke="#fff3c0" stroke-width="2.2"/></g><circle cx="20" cy="20" r="4.6" fill="#c5d68a"/><circle cx="20" cy="20" r="1.8" fill="#7d9a4c"/>`;
};
const PINK_BLOOM = blossom('#d92f6b', '#ff86ac'), CORAL_BLOOM = blossom('#f0573f', '#ffa58c');

const RED_BALL = footy('#cf2f33', '#6e1519', '#ff9a8f');
// American football: pointed ends, two white bands and laces along the middle
const PIGSKIN = '<g transform="rotate(-32 20 20)"><path fill="#9a4f26" d="M1.5 20Q10 7.5 20 7.5T38.5 20Q30 32.5 20 32.5T1.5 20Z"/><path fill="#000" opacity=".17" d="M1.5 20Q10 25 20 25T38.5 20Q30 32.5 20 32.5T1.5 20Z"/><path d="M9.5 13Q12.5 20 9.5 27M30.5 13Q27.5 20 30.5 27" stroke="#fff" stroke-width="2.6" fill="none"/><path d="M14 17.5H26M16 15.2V19.8M18.7 15.2V19.8M21.3 15.2V19.8M24 15.2V19.8" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><path d="M1.5 20Q10 7.5 20 7.5T38.5 20Q30 32.5 20 32.5T1.5 20Z" fill="none" stroke="#54270f" stroke-width="1.3"/></g>';
const HELMET = '<path fill="#ff7a1f" d="M3 23Q1 5 18 4 34 4 35.5 18L35 20.5H25Q22.5 24 23.5 29L20 34Q14 36 9 33 4 30 3 23Z"/><path fill="#000" opacity=".15" d="M3 23Q4 30 9 33 14 36 20 34L23.5 29Q22.5 24 25 20.5 20 27 12 27 5 27 3 23Z"/><path d="M4 15Q9 5.5 20 5.2 29 5.5 33 11" stroke="#fff" stroke-width="3.2" fill="none"/><path d="M7 18Q8 13 11 11" stroke="#ffc79a" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="16.5" cy="22.5" r="2.6" fill="#2b2f39"/><path d="M24.5 24H37.6M24.5 29.3H37.4M31 24V34.5M35 20.5Q40 27.5 36 34.5H30Q25.5 34 23.8 29.5" stroke="#dfe4ec" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';

const corners = '<g fill="none" stroke="currentColor" stroke-width="1.2" opacity=".75"><rect x="6" y="6" width="88" height="96" rx="6"/><path d="M6 20Q18 18 20 6M94 20Q82 18 80 6M6 88Q18 90 20 102M94 88Q82 90 80 102"/></g>';
const BACKS = {
  refined: corners + spin(36, 50, 54, '<path d="M50 24v7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>') + '<circle cx="50" cy="54" r="18" fill="none" stroke="currentColor" stroke-width="1.4"/>' + twelve(62, 23),
  contemporary: '<rect x="7" y="7" width="86" height="94" rx="9" fill="none" stroke="currentColor" opacity=".4"/><circle cx="50" cy="54" r="29" fill="none" stroke="#d987ff" stroke-width="2.4" stroke-dasharray="120 63" transform="rotate(20 50 54)"/><circle cx="50" cy="54" r="24" fill="none" stroke="#3fd4ff" stroke-width="1.6" stroke-dasharray="90 61" transform="rotate(190 50 54)"/>' + twelve(62, 23),
  forest: `<path d="M8 26H92M8 54H30M70 54H92M8 82H92" stroke="#000" opacity=".25" stroke-width="1.5"/>${spin(16, 50, 54, '<path d="M50 27q6-8 2-14-8 5-2 14" fill="#9cc56a"/>')}<circle cx="50" cy="54" r="26" fill="none" stroke="#7fa653" stroke-width="1.5"/>${twelve(62, 23)}`,
  castle: `<path d="M7 7H93V83L50 101 7 83Z" fill="none" stroke="currentColor" stroke-width="2"/>${crown(50, 48, 1.05)}`,
  snow: corners + flake(50, 54, 31, 3),
};
// A crow's head on a round badge. Our own drawing, not the club's.
const BADGE = '<circle cx="20" cy="20" r="18.5" fill="#d42a3c" stroke="#ffc83a" stroke-width="2.4"/><path fill="#121c38" d="M8.5 34Q5 22 11 14 16 7 24 9 29.5 10.5 30 17 29.5 22 25 24 24.5 29 28 36L23.5 33.5 21 37.5 17.5 34 14 37 12.5 33Z"/><path fill="#3b4767" d="M27.5 11.5Q35 12 38 20 32.5 17.5 29.5 19.5Z"/><path fill="#26304c" d="M29.5 20.5Q33 19 35.5 21.5 31.5 24 27 23.3Z"/><path d="M12.5 18Q16 11.5 22 11.5M11.5 25Q12 22 13.5 20M16 29Q16 25.5 18 23" stroke="#5470b8" stroke-width="1.5" fill="none" stroke-linecap="round"/><circle cx="23.5" cy="15.5" r="2.3" fill="#ffc83a"/><circle cx="24" cy="15.5" r="1.1" fill="#0b1020"/>';
BACKS.footy = `<path fill="#d42a3c" d="M0 39H100V47H0ZM0 61H100V69H0Z"/><path fill="#ffc83a" d="M0 47H100V51.5H0ZM0 56.5H100V61H0Z"/><rect x="6" y="6" width="88" height="96" rx="8" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".7"/><circle cx="50" cy="54" r="34" fill="#13234b"/><g transform="translate(18 22) scale(1.6)">${BADGE}</g>`;
// A helmet between the yard lines, then a gum blossom on its leaves
BACKS.gridiron = `<g stroke="currentColor"><rect x="6" y="6" width="88" height="96" rx="8" fill="none" stroke-width="1.4" opacity=".7"/><path d="M6 30H94M6 78H94" stroke-width="1.6" opacity=".5"/><path d="${range(9).map(i => `M${14 + i * 9} 13v7M${14 + i * 9} 88v7`).join('')}" stroke-width="2" opacity=".5"/></g><circle cx="50" cy="54" r="33" fill="#15171d" stroke="#ff7a1f" stroke-width="2.4"/><g transform="translate(22 27) scale(1.38)">${HELMET}</g>`;
BACKS.matilda = corners + `<g>${[1, -1].map(s => `<g transform="translate(50 54) scale(${s * .84} .84) rotate(-14)"><path fill="#8fc0a0" d="M4 4Q16-8 28-4 40 2 44 18 30 12 20 14 10 14 4 4Z"/></g>`).join('')}<path fill="#b7d9bf" d="M46 66Q40 82 50 98 60 82 54 66Z"/><path fill="#8fc0a0" d="M36 60Q22 66 16 84 32 82 42 70ZM64 60Q78 66 84 84 68 82 58 70Z"/></g><g transform="translate(16 13) scale(1.7)">${PINK_BLOOM}</g>`;
BACKS.space = `<rect x="7" y="7" width="86" height="94" rx="9" fill="none" stroke="currentColor" opacity=".45"/><g fill="none" stroke="currentColor" stroke-width="1.3" opacity=".7"><ellipse cx="50" cy="54" rx="38" ry="15" transform="rotate(-28 50 54)"/><ellipse cx="50" cy="54" rx="38" ry="15" transform="rotate(38 50 54)" stroke-dasharray="3 4"/></g><g fill="#ffe27a"><circle cx="20" cy="22" r="1.8"/><circle cx="80" cy="26" r="1.3"/><circle cx="24" cy="88" r="1.3"/><circle cx="77" cy="89" r="1.9"/><circle cx="50" cy="17" r="1.2"/></g><g transform="rotate(32 50 54) translate(24 27) scale(1.3)">${ROCKET}</g>`;
BACKS.sea = corners + '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M43 78H57L60 71Q82 58 78 41 73 37 68 39 65 27 57 29 50 20 43 29 35 27 32 39 27 37 22 41 18 58 40 71Z"/><path d="M50 70V31M45.5 70 33 41M54.5 70 67 41M41.5 69 24 47M58.5 69 76 47"/><path d="M26 89q6-5 12 0t12 0 12 0 12 0" opacity=".7"/></g>';
BACKS.hybrid = BACKS.refined;
BACKS.christmas = BACKS.snow;
// "Surprise me" deals the looks out like tiles: every one turns up once before any repeats. The order comes from
// the match's id, so it survives a reload, and two phones that both use it see the same look without sharing anything.
export function lookFor(match, round) {
  const ids = THEMES.map(t => t.id); let n = 2166136261;
  for (const ch of String(match)) n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
  for (let i = ids.length - 1; i > 0; i--) { n = Math.imul(n ^ (n >>> 15), 2246822519) + 3266489917 | 0; const j = ((n ^ (n >>> 13)) >>> 0) % (i + 1); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  return ids[(round - 1) % ids.length];
}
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
const CUP = '<path d="M12 8Q3 7 5 14 7 20 14 20M28 8Q37 7 35 14 33 20 26 20" fill="none" stroke="#c98f12" stroke-width="2.4"/><path fill="#ffc83a" d="M10.5 4H29.5Q30.5 21 22 24.5V29H18V24.5Q9.5 21 10.5 4Z"/><path fill="#000" opacity=".14" d="M23 4H29.5Q30.5 21 22 24.5 25 15 23 4Z"/><path d="M14 8Q14 15 17 19" stroke="#fff6d2" stroke-width="2" fill="none" stroke-linecap="round"/><path fill="#9a6a12" d="M14 28.5H26V31H14Z"/><path fill="#d42a3c" d="M11 31H29V37H11Z"/>';
const WHISTLE = '<path d="M31 14Q37 8 33 3" stroke="#d42a3c" stroke-width="2.6" fill="none" stroke-linecap="round"/><path fill="#b4c0cf" stroke="#5a677a" stroke-width="1.5" stroke-linejoin="round" d="M3 13H24A11 11 0 1 1 13.5 21.5H3Z"/><path fill="#5a677a" d="M12 13H18L16.5 17H12Z"/><circle cx="24" cy="24" r="5.5" fill="#5a677a"/><circle cx="25" cy="25.5" r="3" fill="#ffc83a"/><path d="M6 15.5H10" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>';
const BOOT = '<path d="M9 31V35M16 31V35M26 31V35M33 31V35" stroke="#66718a" stroke-width="3.2" stroke-linecap="round"/><path fill="#13234b" d="M5 9Q9 13 14 9L21 17Q24 20 30 20.5 38 22 37 29H6Q3 20 5 9Z"/><path fill="#fff" d="M5.5 27.5H37V31Q37 32 35 32H7Q5.5 32 5.5 30Z"/><path d="M11 26 15.5 17M16 26.5 20 19.5" stroke="#d42a3c" stroke-width="2.4"/><path d="M21 26.5 24 21.5" stroke="#ffc83a" stroke-width="2.4"/><path d="M15.5 14.5 19 12.5M18.5 17.5 22 15.5" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>';
const FLAGS = '<path d="M10 37 27 8M30 37 13 8" stroke="#7a5a35" stroke-width="2.2" stroke-linecap="round"/><path fill="#fff" stroke="#74819a" stroke-width="1.3" stroke-linejoin="round" d="M27 7Q31 5 33 9T39 11L34 21Q31 22 29 18.5T22 17ZM13 7Q9 5 7 9T1 11L6 21Q9 22 11 18.5T18 17Z"/>';
const GOALPOST = '<path d="M20 37V24M7 24H33M7 24V4M33 24V4" stroke="#b98a0c" stroke-width="5.4" stroke-linecap="round" fill="none"/><path d="M20 37V24M7 24H33M7 24V4M33 24V4" stroke="#ffd23c" stroke-width="3.4" stroke-linecap="round" fill="none"/><rect x="16" y="29" width="8" height="9" rx="2.5" fill="#ff7a1f"/>';
const PENALTY = '<path fill="#ffd23c" stroke="#a97c06" stroke-width="1.4" stroke-linejoin="round" d="M5 13Q13 5 20 10T36 8Q32 17 35 27 27 33 20 28T6 32Q10 22 5 13Z"/><path d="M13 13Q15 20 13 26M22 14Q24 20 22 25" stroke="#a97c06" stroke-width="1.8" opacity=".6" fill="none" stroke-linecap="round"/><circle cx="6.5" cy="12.5" r="4" fill="#3a3f4c"/>';
const GUMNUT = '<path d="M20 3V11" stroke="#7a5236" stroke-width="3.5" stroke-linecap="round"/><path fill="#a06d45" d="M9 31Q3 17 13 10H27Q37 17 31 31Z"/><path fill="#000" opacity=".14" d="M22 10H27Q37 17 31 31H25Q30 18 22 10Z"/><ellipse cx="20" cy="31" rx="12" ry="5" fill="#d9a671"/><ellipse cx="20" cy="31" rx="7" ry="2.7" fill="#5a3823"/>';
const GUM_LEAVES = '<path fill="#4f8a68" d="M18 6Q34 8 36 34 22 30 18 20 16 12 18 6Z"/><path fill="#7fb491" d="M20 6Q4 10 5 35 18 30 21 20 22 12 20 6Z"/><path d="M19 8Q10 18 8 31M20 9Q29 18 33 30" stroke="#fff" stroke-width="1.2" opacity=".45" fill="none"/><path d="M19 9V3" stroke="#7a5236" stroke-width="2.4" stroke-linecap="round"/>';
const KOALA_FACE = '<g fill="#9ca2ab"><circle cx="14" cy="22" r="17"/><circle cx="78" cy="22" r="17"/></g><g fill="#f0dfe0"><circle cx="14" cy="24" r="9.5"/><circle cx="78" cy="24" r="9.5"/></g><path fill="#a4aab3" d="M16 32Q16 8 46 8T76 32Q76 62 46 62T16 32Z"/><path fill="#cfd3d8" d="M30 48Q46 40 62 48 58 61 46 61T30 48Z"/><path fill="#33302f" d="M46 26Q55 26 54.5 38 53 48 46 48T37.5 38Q37 26 46 26Z"/><path d="M43 31Q46 29 48 31" stroke="#fff" stroke-width="2" opacity=".4" fill="none"/><circle cx="29" cy="32" r="4" fill="#1d1a1a"/><circle cx="63" cy="32" r="4" fill="#1d1a1a"/><circle cx="30.3" cy="30.6" r="1.3" fill="#fff"/><circle cx="64.3" cy="30.6" r="1.3" fill="#fff"/><path d="M41 53Q46 56 51 53" stroke="#33302f" stroke-width="2" fill="none" stroke-linecap="round"/>';
const CAMPFIRE = '<path fill="#f0602a" d="M9 31Q4 20 13 13 14 19 17 20 15 8 23 2 23 11 29 15 30 12 29 10 37 21 31 31Z"/><path fill="#ffd25a" d="M14 31Q12 24 17 20 19 24 21 23 20 17 24 14 25 21 28 24 29 28 27 31Z"/><path d="M6 36 34 30M6 30 34 36" stroke="#6b4630" stroke-width="4.5" stroke-linecap="round"/>';
// Patchwork: a heart patch, a button, a spool, scissors and a pincushion
const PATCH = '<path fill="#e0566a" d="M20 35Q3 23 4 13 6 4 14 5 18 6 20 10 22 6 26 5 34 4 36 13 37 23 20 35Z"/><path d="M20 30.5Q8 21 8.5 13.5 10 8.5 14.5 9 18 10.5 20 15 22 10.5 25.5 9 30 8.5 31.5 13.5 32 21 20 30.5Z" fill="none" stroke="#fff3e0" stroke-width="1.7" stroke-dasharray="3 2.2"/>';
const BUTTON = '<circle cx="20" cy="20" r="15.5" fill="#2f9c95"/><circle cx="20" cy="20" r="15.5" fill="none" stroke="#1d6b66" stroke-width="1.6"/><circle cx="20" cy="20" r="11" fill="#48bab2"/><circle cx="15.8" cy="15.8" r="2.3" fill="#175a56"/><circle cx="24.2" cy="15.8" r="2.3" fill="#175a56"/><circle cx="15.8" cy="24.2" r="2.3" fill="#175a56"/><circle cx="24.2" cy="24.2" r="2.3" fill="#175a56"/><path d="M15.8 15.8 24.2 24.2M24.2 15.8 15.8 24.2" stroke="#fff0c9" stroke-width="1.7" stroke-linecap="round"/>';
const spool = (c, dark) => `<path fill="#c98f55" d="M9 4H31V9H9ZM9 31H31V36H9Z"/><path fill="#a66f3a" d="M9 7.5H31V9H9ZM9 34H31V36H9Z"/><path fill="${c}" d="M11 9H29V31H11Z"/><path d="M11 13 29 11M11 17.5 29 15.5M11 22 29 20M11 26.5 29 24.5M11 30.5 29 28.5" stroke="${dark}" stroke-width="1.5"/>`;
const SPOOL = spool('#e8a93c', '#b97a1c') + '<path d="M29 27Q38 30 34 36" stroke="#e8a93c" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
const SCISSORS = '<path d="M12 27 29 4M28 27 11 4" stroke="#7f8b99" stroke-width="4.4" stroke-linecap="round"/><path d="M12.5 26 28.5 4.5M27.5 26 11.5 4.5" stroke="#dfe6ee" stroke-width="2.2" stroke-linecap="round"/><circle cx="20" cy="16" r="1.9" fill="#5c6875"/><g fill="none" stroke="#d2495f" stroke-width="4"><ellipse cx="10" cy="31" rx="5" ry="5.5" transform="rotate(24 10 31)"/><ellipse cx="30" cy="31" rx="5" ry="5.5" transform="rotate(-24 30 31)"/></g>';
const PINCUSHION = '<path d="M12 14 6.5 4.5M24 12 24.5 3M29 14 35 5.5" stroke="#cfd6de" stroke-width="1.5"/><circle cx="6.5" cy="4.5" r="2.7" fill="#ffd257"/><circle cx="24.5" cy="3" r="2.7" fill="#5fd0c5"/><circle cx="35" cy="5.5" r="2.7" fill="#fff"/><path fill="#d8412f" d="M20 12Q25 8.5 31 11 38 14 37 23.5 36 36 20 36 4 36 3 23.5 2 14 9 11 15 8.5 20 12Z"/><path fill="#000" opacity=".13" d="M3.2 25Q9 32 20 32 31 32 36.8 25 35 36 20 36 5 36 3.2 25Z"/><path d="M20 13Q7 19 10.5 34M20 13Q14.5 23 16.5 35.8M20 13Q25.5 23 23.5 35.8M20 13Q33 19 29.5 34" stroke="#a42c1f" stroke-width="1.3" fill="none"/><path d="M7 16.5Q5 20 5.8 24.5" stroke="#f58a76" stroke-width="1.8" stroke-linecap="round" fill="none"/><path fill="#4f9150" stroke="#4f9150" stroke-width=".8" stroke-linejoin="round" d="M20 21.5 17.6 16.6 10 18.5 14.3 13.6 9 10 16.4 10.4 20 6.5 23.6 10.4 31 10 25.7 13.6 30 18.5 22.4 16.6Z"/>';
// Code: passing tests, braces, the duck you explain your bugs to, coffee, and a bug
const PASSED = '<circle cx="20" cy="20" r="16" fill="#1f9d55"/><circle cx="20" cy="20" r="16" fill="none" stroke="#0f5e31" stroke-width="1.6"/><path d="M12 20.5 18 26.5 29 14" stroke="#fff" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const BRACES = '<path d="M15 5Q9 5 9.5 11T5 20Q10 21 9.5 28T15 35M25 5Q31 5 30.5 11T35 20Q30 21 30.5 28T25 35" stroke="#7a4bd0" stroke-width="3.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="20" r="2.6" fill="#7a4bd0"/>';
const DUCK = '<path fill="#ffce32" d="M6.7 15C7.2 16.6 7.4 17.8 6.6 19.6 5 22.8 4.7 26.4 6.2 29.6C8.6 34.8 14 37 21 37 30.2 37 36.9 32.3 38.3 24.2C39 20.8 39 17.6 38 16.2 37 14.9 35.6 15.3 34.7 16.9 33.4 19.2 31.5 21.3 28 21.3 24.6 21.3 21.8 18.8 23 15.7Z"/><path fill="#f0ad14" d="M6.2 29.6C8.6 34.8 14 37 21 37 30.2 37 36.9 32.3 38.3 24.2C34.6 30.7 28 33.6 20.8 33.6 14.4 33.6 9.3 32.3 6.2 29.6Z"/><circle cx="15" cy="12" r="8.8" fill="#ffce32"/><path fill="#f0ad14" d="M16.8 26C17.4 23.2 21 22.6 24.6 22.8 28 23 30.4 23.1 32 22.5 33.6 22 34.4 23 33.8 24.5 32.4 28.2 28.4 31.2 23.7 31 19.6 30.8 16.2 28.9 16.8 26Z"/><path d="M7.6 24.6Q7.7 22.6 8.8 21" stroke="#fff0b0" stroke-width="1.5" fill="none" stroke-linecap="round"/><path fill="#c9501a" d="M2.4 13.6C2.8 15.9 4.6 17 6.3 16.8 7.8 16.6 8.6 15.4 8.8 13.6Z"/><path fill="#f3702b" d="M8.6 9.6C6.6 9.4 5.2 10.8 3.2 10.9 1.6 11 .3 11.1.3 12.5.4 14.2 3 14.9 5.2 14.9 7 14.9 8.7 14.5 9.3 13.4 9.9 12.2 9.9 9.7 8.6 9.6Z"/><circle cx="12.6" cy="9.8" r="1.9" fill="#231a08"/><circle cx="12" cy="9.2" r=".65" fill="#fff"/><path d="M16 5.8Q20 6.3 21.3 10" stroke="#fff0b0" stroke-width="1.5" stroke-linecap="round" fill="none"/>';
const COFFEE = '<path d="M14 9Q11 6 14 2M21 9Q18 6 21 2" stroke="#a9b4c0" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M29 17Q38 16 37 23T28 30" stroke="#4a86e8" stroke-width="3.6" fill="none"/><path fill="#4a86e8" d="M5 12H30V29Q30 36 23 36H12Q5 36 5 29Z"/><path fill="#3469c0" d="M24 12H30V29Q30 36 23 36H20Q25 32 24 12Z"/><path fill="#5b3520" d="M7 12H28V15H7Z"/><path d="M12 21 9 24.5 12 28M21 21 24 24.5 21 28M18 20 15 29" stroke="#fff" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const BUG = '<path d="M11 16 4 12M10 22H3M11 28 5 33M29 16 36 12M30 22H37M29 28 35 33M16 8 13 3M24 8 27 3" stroke="#5a1220" stroke-width="2.2" stroke-linecap="round"/><path fill="#5a1220" d="M12 13Q13 6 20 6T28 13Z"/><path fill="#e23a50" d="M20 12Q31 12 31 23 30 36 20 36 10 36 9 23 9 12 20 12Z"/><path d="M20 12V36" stroke="#5a1220" stroke-width="1.9"/><g fill="#5a1220"><circle cx="14.5" cy="19" r="2.2"/><circle cx="25.5" cy="19" r="2.2"/><circle cx="14.5" cy="27.5" r="2"/><circle cx="25.5" cy="27.5" r="2"/></g>';
BACKS.quilt = `<rect x="5" y="5" width="90" height="98" rx="8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="5 3.5" opacity=".85"/><g transform="translate(50 54)"><path fill="#f6e6c8" d="M-34-34H34V34H-34Z"/>${range(4).map(i => `<g transform="rotate(${i * 90})"><path fill="#e0566a" d="M0 0-17-17 0-34Z"/><path fill="#b93b52" d="M0 0 17-17 0-34Z"/><path fill="#2f8f88" d="M-34-34H-17V-17H-34Z"/><path fill="#e8a93c" d="M-17-17V-34L0-34Z" opacity=".9"/><path fill="#e8a93c" d="M17-17V-34L0-34Z" opacity=".9"/></g>`).join('')}<path fill="none" stroke="#fff6e4" stroke-width="1.3" stroke-dasharray="3 2.4" d="M-31-31H31V31H-31Z"/><circle r="6" fill="#fff0c9"/><circle cx="-2" r="1.2" fill="#7a4a2c"/><circle cx="2" r="1.2" fill="#7a4a2c"/></g>`;
BACKS.code = `<rect x="7" y="8" width="86" height="92" rx="8" fill="#0a100e" stroke="currentColor" stroke-width="1.4"/><path d="M7 24H93" stroke="currentColor" stroke-width="1.2" opacity=".6"/><circle cx="16" cy="16" r="2.8" fill="#ff5f57"/><circle cx="25" cy="16" r="2.8" fill="#febc2e"/><circle cx="34" cy="16" r="2.8" fill="#28c840"/><g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="5.5"><path d="M35 46 21 58 35 70M65 46 79 58 65 70" stroke="#46e58b"/><path d="M56 41 44 75" stroke="#ff7ad9"/></g><path d="M16 90H26" stroke="#46e58b" stroke-width="3" opacity=".9"/><path d="M31 90H52M57 90H72" stroke="currentColor" stroke-width="3" opacity=".35"/>`;

// Pixel art: each letter is one square, looked up in the palette. Runs of one colour are joined up to keep the drawing light.
const pixels = (rows, palette, size, x = 0, y = 0) => {
  const by = {};
  rows.forEach((row, r) => { for (let c = 0; c < row.length;) { const k = row[c], from = c; while (row[c] === k) c++; if (k !== '.') (by[k] ||= []).push(`M${+(x + from * size).toFixed(2)} ${+(y + r * size).toFixed(2)}h${+((c - from) * size).toFixed(2)}v${size}h-${+((c - from) * size).toFixed(2)}z`); } });
  return `<g shape-rendering="crispEdges">${Object.entries(by).map(([k, d]) => `<path fill="${palette[k]}" d="${d.join('')}"/>`).join('')}</g>`;
};
// Platform world: a gem, a coin, a heart, a potion, and a grumpy blob
const small = (rows, palette) => pixels(rows, { k: '#1d1838', w: '#fff', ...palette }, 3, .5, .5);
const GEM = small(['', '...kkkkkkk...', '..kwwaaaabk..', '.kwwaaaaabbk.', 'kkkkkkkkkkkkk', 'kwaakaaakabbk', '.kwaakaakabk.', '..kwakaakbk..', '...kwaakbk...', '....kwabk....', '.....kbk.....', '......k......'], { a: '#2fd08a', w: '#c8ffe6', b: '#128a5c' });
const COIN = small(['', '....kkkkk....', '..kkyyyyykk..', '.kyywwyyyyyk.', '.kywyyoyyyok.', 'kyywyoooyyyok', 'kyyyoooooyyok', 'kyyyyoooyyyok', '.kyyyyoyyyok.', '.kyyyyyyyook.', '..kkoooookk..', '....kkkkk....'], { y: '#ffd23f', o: '#e08a12', w: '#fff6c9' });
const HEART = small(['', '..kkk...kkk..', '.krrrk.krrrk.', 'krwwrrkrrrrrk', 'krwrrrrrrrrsk', 'krrrrrrrrrrsk', '.krrrrrrrrsk.', '..krrrrrrsk..', '...krrrrsk...', '....krrsk....', '.....ksk.....', '......k......'], { r: '#ff4f6d', s: '#b9264b' });
const POTION = small(['....kkkkk....', '....kccck....', '....kkkkk....', '.....kwk.....', '....kwbbk....', '...kwbbbbk...', '..kwbbbbbbk..', '.kwuuuuuuuuk.', '.kuuvuuuuuuk.', '.kuuuuuvuuuk.', '.kuuuuuuuzzk.', '..kzzzzzzzk..', '...kkkkkkk...'], { c: '#b9743a', b: '#d9f1ff', u: '#3aa0ff', v: '#bfe3ff', z: '#1f6fd0' });
const BLOB_ROWS = ['', '.kk.......kk.', '.kyk.kkk.kyk.', '..kkpppppkk..', '.kpphhpppppk.', '.kphpppppppk.', 'kppwwpppwwppk', 'kppwkpppwkppk', 'kpppppppppppk', 'kppkwkwkwkppk', 'kqqqkkkkkqqqk', '.kqqqqqqqqqk.', '..kkkkkkkkk..'], BLOB_INK = { p: '#9a5cf0', q: '#6f36c4', h: '#d7b5ff', y: '#ffd23f' };
const BLOB = small(BLOB_ROWS, BLOB_INK);
// Our hero: an orange cat in flying goggles and a teal scarf
const CAT_FACE = ['..kk........kk..', '.kook......kook.', '.koookkkkkkoook.', '.kooooooooooook.', 'kggggggggggggggk', 'kgwwwwwggwwwwwgk', 'kgwwkkwggwwkkwgk', 'kgwwkkwggwwkkwgk', '.kggggooooggggk.', '.kooccckkcccook.', '.kooccccccccook.'];
const CAT = [...CAT_FACE, '..kttttttttttk..', '..kkttooooookk..', '..koooccccoook..', '..koooccccoook..', '..kkddkkkkddkk..', '..kbbbk..kbbbk..'];
const CAT_INK = { k: '#241538', o: '#ff8a2b', d: '#d9601a', c: '#ffe6bf', t: '#17b3a2', g: '#5a3fa0', w: '#dff7ff', b: '#f4f0ff' };
// Face down, the whole tile is our hero, scarf and all
BACKS.pixel = `<g shape-rendering="crispEdges"><path fill="#ff8a2b" d="M0 0h100v108H0z"/><path fill="#ffb36b" d="M12 8h8v8h-8zM80 8h8v8h-8zM40 16h20v4H40z"/><path fill="#d9601a" d="M44 20h4v8h-4zM52 20h4v8h-4zM4 68h12v4H4zM84 68h12v4H84zM4 76h8v4H4zM88 76h8v4h-8z"/><path fill="#5a3fa0" d="M4 32h92v32H4z"/><path fill="#7a5cc8" d="M4 32h92v4H4z"/><path fill="#dff7ff" d="M12 36h32v28H12zM56 36h32v28H56z"/><path fill="#fff" d="M12 36h12v8H12zM56 36h12v8H56z"/><path fill="#241538" d="M28 44h12v16H28zM60 44h12v16H60z"/><path fill="#fff" d="M28 44h4v4h-4zM60 44h4v4h-4z"/><path fill="#ffe6bf" d="M28 68h44v16H28zM32 64h12v4H32zM56 64h12v4H56z"/><path fill="#241538" d="M44 68h12v4H44zM48 72h4v4h-4zM40 76h8v4h-8zM52 76h8v4h-8z"/><path fill="#17b3a2" d="M4 84h92v24H4z"/><path fill="#3fd8c4" d="M4 84h92v4H4z"/><path fill="#0d7f75" d="M4 96h60v4H4zM68 92h16v16H68z"/><path fill="#17b3a2" d="M72 92h8v12h-8z"/><path fill="none" stroke="#1d1838" stroke-width="8" d="M0 20L4 20L4 8L8 8L8 0L20 0L20 4L28 4L28 8L36 8L36 12L64 12L64 8L72 8L72 4L80 4L80 0L92 0L92 8L96 8L96 20L100 20L100 96L96 96L96 104L88 104L88 108L12 108L12 104L4 104L4 96L0 96Z"/></g>`;

// Coffee: a latte from above, a doughnut for nought, a croissant, a cup to go, and a stovetop pot
const HEART_SHAPE = 'M0 11Q-12.5 3-11.5-4-9.5-11.5-3.5-10-1-9 0-6 1-9 3.5-10 9.5-11.5 11.5-4 12.5 3 0 11Z';
// x, y is the middle of the cup. The heart sits one unit low, so its round top and its point are equally far from the rim.
const latteHeart = (s, x, y) => `<g transform="translate(${x} ${y}) scale(${s}) translate(0 1)"><path fill="#fff1d8" d="${HEART_SHAPE}"/><path fill="#a8683a" transform="translate(0 -.3) scale(.7)" d="${HEART_SHAPE}"/><path fill="#fff1d8" transform="translate(0 -.6) scale(.44)" d="${HEART_SHAPE}"/></g>`;
const LATTE = `<circle cx="19" cy="21" r="17" fill="#d9c7ad"/><circle cx="19" cy="21" r="16" fill="#fffaf0"/><path d="M31 11Q38 4 38.5 8 38 13 33.5 14.5" fill="none" stroke="#fffaf0" stroke-width="3.6"/><path d="M31 11Q38 4 38.5 8 38 13 33.5 14.5" fill="none" stroke="#c9b392" stroke-width="1"/><circle cx="19" cy="21" r="12.6" fill="#8a4f28"/><circle cx="19" cy="21" r="11.5" fill="#b06f3e"/>${latteHeart(.82, 19, 21)}`;
const DONUT = `<path fill="#d99a55" fill-rule="evenodd" d="M20 3.5A16.5 16.5 0 1 0 20 36.5 16.5 16.5 0 1 0 20 3.5ZM20 14.5A5.5 5.5 0 1 1 20 25.5 5.5 5.5 0 1 1 20 14.5Z"/><path fill="#f58fae" fill-rule="evenodd" d="M20 5Q29 4 33 11 37 17 33.5 23 35 29 28 31 23 35.5 17.5 32 10 34 8.5 27 3.5 23 6 17 5.5 9 13 8 16 4.5 20 5ZM20 13.5A6.5 6.5 0 1 0 20 26.5 6.5 6.5 0 1 0 20 13.5Z"/><path d="M12 13Q15 9.5 19 9" stroke="#ffd3df" stroke-width="2.2" fill="none" stroke-linecap="round"/><g stroke-width="2" stroke-linecap="round"><path d="M27 10 29 12M10 21 11 24M23 30 26 29" stroke="#fff6d8"/><path d="M31 18 30 21M14 28 16 30M22 7.5 24 8" stroke="#2f9c8a"/><path d="M28 26 30 25M9.5 16 11.5 15" stroke="#7a3f1d"/></g>`;
const CROISSANT = '<path fill="#8d4a17" d="M2 27Q1 15 10 9 20 3 30 9 39 15 38 27 36 33 31 31 28 24 20 23.5 12 24 9 31 4 33 2 27Z"/><path fill="#e39a3f" d="M3.5 26Q3 17 10 11.5L13.5 22Q9 24 7.5 29.5 4 31 3.5 26ZM36.5 26Q37 17 30 11.5L26.5 22Q31 24 32.5 29.5 36 31 36.5 26Z"/><path fill="#f0b45a" d="M11.5 10.5Q15 7.5 19 7.3V21.8Q17 21.8 15 21.5ZM28.5 10.5Q25 7.5 21 7.3V21.8Q23 21.8 25 21.5Z"/><path d="M6 21Q7 16.5 10 14.5M14.5 11.5Q16 10 17.5 9.8M23 9.8Q25 10.2 26 11.5M31.5 15.5Q33.5 18 34 21" stroke="#ffe0a3" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
const TOGO = '<path fill="#fffaf0" d="M8.5 11H31.5L28.5 38H11.5Z"/><path fill="#d9c7ad" d="M25 11H31.5L28.5 38H23.5Z"/><path fill="#1f7a63" d="M9.3 18H30.7L29.3 30H10.7Z"/><path fill="#155746" d="M24.6 18H30.7L29.3 30H24Z"/><path fill="#4a2a18" d="M10 3H30L31 7H9ZM6.5 7H33.5V11.5H6.5Z"/><path fill="#6b4128" d="M11 4H20L19.5 6H10.5ZM7.5 8H22V9.5H7.5Z"/><g transform="translate(19.5 24) rotate(28)"><ellipse rx="3.3" ry="4.7" fill="#ffe3b8"/><path d="M0-4.7Q2-1.5 0 0T0 4.7" stroke="#1f7a63" stroke-width="1.2" fill="none"/></g>';
const MOKA = '<path d="M29 12Q38 11 37 20L34 24" stroke="#33211a" stroke-width="3.6" fill="none" stroke-linecap="round"/><path fill="#d8503a" d="M10 11H30L27 21H13ZM13 24H27L31 37H9Z"/><path fill="#a5301f" d="M23 11H30L27 21H23.5ZM22.5 24H27L31 37H24Z"/><path fill="#ffc2ae" d="M12.5 12.5H15L16 20H14.5ZM15 25.5H17L15.5 35.5H12Z"/><path fill="#e9edf0" d="M12 20.5H28V24.5H12Z"/><path fill="#e9edf0" d="M10 11 4 9 11 7ZM11 11 14 6H26L29 11Z"/><path fill="#33211a" d="M17.5 2H22.5V6H17.5Z"/>';
const BEAN = (x, y, r, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse rx="6" ry="8.5" fill="#7a4424"/><path fill="#5a2f17" d="M0-8.5Q6-8 6 0T0 8.5Q4 4 1.5 0T0-8.5Z"/><path d="M0-8Q3-3 0 0T0 8" stroke="#331808" stroke-width="1.7" fill="none"/><path d="M-3.5-3Q-3-5.5-1.5-6.5" stroke="#b67c50" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>`;
// The whole tile is a cup from above, handle in the corner. Face down shows the latte art
BACKS.coffee = `<path fill="#fffaf0" d="M0 0h100v108H0z"/><path fill="none" stroke="#cdb48f" stroke-width="3" d="M87.1 32.5L89.7 36.7L91.9 41.3L93.5 46.0L94.7 50.9L95.4 55.9L95.5 60.9L95.1 65.9L94.1 70.8L92.7 75.6L90.7 80.3L88.3 84.7L85.4 88.8L82.1 92.6L78.4 96.0L74.4 99.0L70.1 101.5L65.5 103.6L60.8 105.2L55.9 106.3L50.9 106.9L45.9 107.0L40.9 106.5L35.9 105.4L31.2 103.9L26.6 101.9L22.2 99.4L18.1 96.4L14.4 93.1L11.1 89.4L8.1 85.3L5.6 80.9L3.6 76.3L2.1 71.6L1 66.6L0.5 61.6L0.6 56.6L1.2 51.6L2.3 46.7L3.9 42.0L6 37.4L8.5 33.1L11.5 29.1L14.9 25.4L18.7 22.1L22.8 19.2L27.2 16.8L31.9 14.8L36.7 13.4L41.6 12.4L46.6 12.0L51.6 12.1L56.6 12.8L61.5 14.0L66.2 15.6L70.8 17.8L75 20.4L83.7 11.8L85.9 10.2L88.4 9.4L91 9.4L93.6 10.2L95.7 11.8L97.3 13.9L98.1 16.5L98.1 19.1L97.3 21.6L95.7 23.8Z"/><path d="M76 31.5 91 16.5" stroke="#dccbb0" stroke-width="5" stroke-linecap="round"/><path d="M75 29.5 89 15.5" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path fill="none" stroke="#dccbb0" stroke-width="3.5" d="M91.5 59.5A43.5 43.5 0 0 1 48 103.0"/><circle cx="48" cy="59.5" r="38.5" fill="#6b3a1d"/><circle cx="48" cy="59.5" r="36.5" fill="#b06f3e"/><path d="M17.5 45.3A33.6 33.6 0 0 1 36.5 27.9" stroke="#d39a63" stroke-width="2.4" stroke-linecap="round" fill="none"/>${latteHeart(2.6, 48, 59.5)}`;
const MOTIFS = {
  pixel: { neg: GEM, zero: COIN, low: HEART, mid: POTION, high: BLOB },
  coffee: { neg: LATTE, zero: DONUT, low: CROISSANT, mid: TOGO, high: MOKA },
  quilt: { neg: PATCH, zero: BUTTON, low: SPOOL, mid: SCISSORS, high: PINCUSHION },
  code: { neg: PASSED, zero: BRACES, low: DUCK, mid: COFFEE, high: BUG },
  matilda: { neg: PINK_BLOOM, zero: GUMNUT, low: GUM_LEAVES, mid: `<g transform="translate(1 9) scale(.38)">${KOALA_FACE}</g>`, high: CAMPFIRE },
  footy: { neg: CUP, zero: WHISTLE, low: RED_BALL, mid: BOOT, high: FLAGS },
  gridiron: { neg: HELMET, zero: WHISTLE, low: PIGSKIN, mid: GOALPOST, high: PENALTY },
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
    pixel: `<g transform="translate(40 1)">${COIN}</g>`, coffee: `<g transform="translate(40 1)">${LATTE}</g>`,
    matilda: `<g transform="translate(40 1)">${PINK_BLOOM}</g>`, quilt: `<g transform="translate(40 1)">${SPOOL}</g>`, code: `<g transform="translate(40 1)">${DUCK}</g>`,
    footy: `<g transform="translate(40 1)">${BADGE}</g>`, gridiron: `<g transform="translate(40 1)">${HELMET}</g>`,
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
// Moving bits sit on top of the scenery as small dots of their own, so the browser never has to redraw the picture.
// Positions are in the scene's 1600x900 space. Dots beyond the sides of an upright screen are left out there.
const dot = (kind, x, y, r, look, delay, time) => `<i class="${kind}${Math.abs(x - 800) > 340 ? ' edge' : ''}" style="--y:${+(y / 9).toFixed(1)};left:${+(x / 16).toFixed(2)}%;width:${r / 8}%;${look};animation-delay:${-delay.toFixed(1)}s${time ? `;animation-duration:${time}s;animation-timing-function:steps(${time * 30})` : ''}"></i>`;
const snowfall = n => range(n).map(i => dot('fall', spot(i, 7, 1600), spot(i, 11, 900), 1.5 + i % 3, `background:#fff;opacity:${(.35 + i % 4 * .13).toFixed(2)}`, i * 1.7, 12 + i % 5 * 3)).join('');

// Bubbles drift up; the same slow loop as falling snow, run backwards
const bubbles = n => range(n).map(i => dot('fall rise', spot(i, 7, 1600), spot(i, 11, 900), 3 + i % 4 * 2, `background:rgb(255 255 255 / .12);border:1px solid #dffaff;opacity:${(.4 + i % 3 * .15).toFixed(2)}`, i * 1.9, 13 + i % 5 * 3)).join('');
// Waving from the moon, in the gap between the two piles
// The little figure between the two piles stands on the same spot in every theme. Its art is drawn upwards from 0 0,
// and stays within 55 or so of the middle near the ground, so the buttons don't cover it.
const figure = (art, shadow, dark = .3) => `<g transform="translate(800 862)"><ellipse cy="1" rx="${shadow}" ry="8" fill="#000" opacity="${dark}"/>${art}</g>`;
const burst = (x, y, out, inn, n = 9) => 'M' + range(n * 2).map(i => { const r = i % 2 ? inn : out, a = i * Math.PI / n; return `${(x + Math.sin(a) * r).toFixed(1)} ${(y - Math.cos(a) * r).toFixed(1)}`; }).join('L') + 'Z';
const spin8 = (x, y, r) => { const at = i => [x + Math.cos((i + .5) * Math.PI / 4) * r, y + Math.sin((i + .5) * Math.PI / 4) * r].map(n => n.toFixed(1)).join(' '), k = (r * .42).toFixed(1); return `M${at(0)}${range(8).map(i => `A${k} ${k} 0 0 1 ${at(i + 1)}`).join('')}Z`; }; // a scalloped disc
const both = shape => shape + `<g transform="scale(-1 1)">${shape}</g>`; // the same on the left and right
const ASTRONAUT = `<rect x="-24" y="-75" width="48" height="42" rx="10" fill="#8d97bd"/>${both('<path fill="#e4e9f8" d="M1.5-38H16V-8H1.5Z"/><path fill="#8d97bd" d="M1.5 1V-10H11Q19-9 19 1Z"/>')}
  <path d="M-17-62Q-30-57-30-43M17-62Q31-64 35-80" stroke="#e4e9f8" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="-30" cy="-38" r="7.5" fill="#8d97bd"/><circle cx="36.5" cy="-86" r="7.5" fill="#8d97bd"/>
  <rect x="-20" y="-74" width="40" height="44" rx="13" fill="#fff"/><path fill="#c9d1ea" d="M10-74Q20-73 20-61V-43Q20-31 7-30 13-50 10-74Z"/><rect x="-12" y="-59" width="24" height="15" rx="4" fill="#59608f"/><circle cx="-5" cy="-51.5" r="3" fill="#ff7a4d"/><circle cx="5" cy="-51.5" r="3" fill="#6fe39a"/>
  <circle cy="-94" r="25" fill="#fff"/><path fill="#c9d1ea" d="M10-117A25 25 0 0 1 6-70Q22-92 10-117Z"/><rect x="-19" y="-108" width="38" height="29" rx="14" fill="#1d2a5c"/><path d="M-12-95Q-11-102-4-102.5" stroke="#9fd8ff" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const CLAM = `<path fill="#f29bb0" d="M-46-34A16 16 0 0 1-40-65 16 16 0 0 1-16-84 16.5 16.5 0 0 1 16-84 16 16 0 0 1 40-65 16 16 0 0 1 46-34Z"/>${both('<path d="M5-46 15-82M15-44 38-64" stroke="#d9708d" stroke-width="3" stroke-linecap="round"/>')}<path d="M-30-83Q-26-88-21-88" stroke="#ffd3de" stroke-width="3.5" stroke-linecap="round" fill="none"/>
  <path fill="#7a2f4c" d="M-46-34Q0-58 46-34 0-10-46-34Z"/><circle cy="-34" r="13" fill="#fdf6ff"/><path fill="#cdbfe0" d="M8-44A13 13 0 0 1-8-24Q8-26 8-44Z"/><circle cx="-4.5" cy="-39" r="3.5" fill="#fff"/><path fill="#d9708d" d="M-46-34Q0-10 46-34 45 0 0 0-45 0-46-34Z"/>${both('<path d="M9-19Q9-10 6-3M26-23Q25-13 18-5" stroke="#b34d6d" stroke-width="3" stroke-linecap="round" fill="none"/>')}`;

// A footy ground on a sunny day, in navy, red and gold. No club logos or real jumpers' badges.
const NAVY = '#13234b', RED = '#d42a3c', GOLD = '#ffc83a';
const stroke = (d, c, w, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const limb = (d, c, w) => stroke(d, c, w) + stroke(d, '#000', w * .4, `opacity=".14" transform="translate(${w * .26} 0)"`); // shaded down one side
// Seen from behind, so there's a number on the back. legs: [thigh, shin, boot x, boot y, boot turn]
const player = ({ x, y, id, jumper, shorts, sock, skin, hair, number, ink = '#fff', edge = NAVY, arms, legs }) => `<g transform="translate(${x} ${y})">
  ${legs.map(([thigh, shin, bx, by, turn]) => limb(thigh, skin, 23) + limb(shin, skin, 17) + stroke(shin, sock, 18, 'stroke-dasharray="34 200" pathLength="60" stroke-dashoffset="-30"') + `<g transform="translate(${bx} ${by}) rotate(${turn})"><path fill="#1b2130" d="M-10-7H10L12 8Q0 14-12 8Z"/><path d="M-9 13V17M0 14V18M9 13V17" stroke="#cfd6e2" stroke-width="3"/><path d="M-9 1H9" stroke="${GOLD}" stroke-width="2.5"/></g>`).join('')}
  <path fill="${shorts}" d="M-24 34H24L29 66Q16 71 5 67L0 52-5 67Q-16 71-29 66Z"/><path d="M0 38V54" stroke="#000" stroke-width="2" opacity=".25"/>
  <path fill="${skin}" d="M-8-46H8V-30H-8Z"/>
  <clipPath id="${id}"><path d="M-29-24Q-24-33-10-36 0-31 10-36 24-33 29-24L23-6 25 40H-25L-23-6Z"/></clipPath><g clip-path="url(#${id})">${jumper}<path fill="#000" opacity=".13" d="M8-40H40V44H12Q4 0 8-40Z"/></g>
  <text x="0" y="17" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="31" fill="${ink}" stroke="${edge}" stroke-width="5" paint-order="stroke">${number}</text>
  ${arms.map(([d, hx, hy]) => limb(d, skin, 13) + `<circle cx="${hx}" cy="${hy}" r="8" fill="${skin}"/>`).join('')}
  <circle cx="-15" cy="-57" r="4" fill="${skin}"/><circle cx="15" cy="-57" r="4" fill="${skin}"/><path fill="${hair}" d="M-15-58Q-17-78 0-79 17-78 15-58 14-44 6-42 0-46-6-42-14-44-15-58Z"/><path d="M-9-68Q-4-74 4-74" stroke="#fff" stroke-width="3" opacity=".18" fill="none" stroke-linecap="round"/></g>`;
const hoops = `<path fill="${NAVY}" d="M-40-40H40V50H-40Z"/>${range(4).map(i => `<path fill="${RED}" d="M-40 ${-30 + i * 20}H40v6H-40z"/><path fill="${GOLD}" d="M-40 ${-24 + i * 20}H40v5H-40z"/>`).join('')}`;
const chevrons = '<path fill="#15171c" d="M-40-40H40V50H-40Z"/>' + [['#fff', -34], ['#12a5b0', -22], ['#fff', -10]].map(([c, y]) => `<path fill="none" stroke="${c}" stroke-width="${c === '#fff' ? 6 : 13}" d="M-46 ${y}L0 ${y + 30} 46 ${y}"/>`).join(''); // black, with white and teal Vs
// A whole crow in a team scarf, about 104 x 92, standing on whatever is at (54, 88)
const CROW = `<path d="M50 66 48 87M59 65 61 87M40 89 48 86 56 89M53 89 61 86 69 89" stroke="#59627a" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path fill="#18223c" d="M0 78 14 58Q26 42 46 34 50 13 67 11 83 11 86 25 87 38 77 48 71 66 50 71 34 73 24 70L10 80 11 74Z"/><path fill="#2b3a63" d="M12 68Q28 42 52 41 66 45 60 55 48 70 12 68Z"/><path d="M22 65Q34 52 50 50M32 66Q42 58 54 56" stroke="#4c62a0" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M55 23Q59 15 68 15" stroke="#4c62a0" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path fill="#39435c" d="M82 16Q97 17 103 28 93 25 84 28Z"/><path fill="#262f45" d="M84 29Q92 27 97 30 91 34 82 33Z"/><circle cx="75" cy="22" r="4.6" fill="${GOLD}"/><circle cx="76" cy="22" r="2.3" fill="#0b1020"/>
  <path fill="${RED}" d="M45 35Q60 48 82 42L79 51Q58 56 41 43Z"/><path d="M44 39Q60 51 80 46" stroke="${GOLD}" stroke-width="3" fill="none"/><path fill="${RED}" d="M46 44 57 49 52 68 42 64Z"/><path d="M45 56 54 59" stroke="${GOLD}" stroke-width="4"/>`;

const rise = x => ((x - 800) / 800) ** 2; // the stands curve up at both ends
// The crowd is drawn as a handful of shapes, one per colour, rather than hundreds of separate people
const crowdOf = (colours, opacity = 1) => {
  const heads = ['', '', ''], tops = {};
  range(6).forEach(r => range(74).forEach(i => {
    const n = r * 74 + i, x = Math.round(i * 22 + (r % 2) * 11 + spot(n, 3, 7)), y = Math.round(438 + r * 21 - rise(x) * 92 + spot(n, 5, 5));
    if (n % 13 === 5) return; // an empty seat
    heads[n * 7 % 3] += `M${x - 5} ${y}a5 5.5 0 1 0 10 0 5 5.5 0 1 0-10 0`;
    const col = colours[(n * 5 + r * 3) % 8];
    tops[col] = (tops[col] || '') + `M${x - 9} ${y + 19}v-6q0-7 9-7t9 7v6z` + (n % 6 === 2 ? `M${x - 9} ${y + 13}l-4-20h4l5 18zM${x + 9} ${y + 13}l4-20h-4l-5 18z` : '');
  }));
  return `<g opacity="${opacity}">${Object.entries(tops).map(([col, d]) => `<path fill="${col}" d="${d}"/>`).join('')}${['#f0c4a0', '#b97e56', '#7d4f33'].map((s, i) => `<path fill="${s}" d="${heads[i]}"/>`).join('')}</g>`;
};
const lightTower = (x, s, metal, lamp, lit) => `<g transform="translate(${x} 60) scale(${s})">${lit ? '<circle cx="0" cy="30" r="260" fill="url(#g)" opacity=".5"/>' : ''}<path d="M-9 420-5 60H5L9 420M-6 110 7 160-7 210 8 260-8 310 9 360" fill="none" stroke="${metal}" stroke-width="4"/><path fill="${metal}" d="M-66-6Q-66-12-60-12H60Q66-12 66-6L60 62H-60Z"/>${range(15).map(i => `<rect x="${-55 + i % 5 * 23}" y="${-5 + (i / 5 | 0) * 21}" width="18" height="16" rx="4" fill="${lamp}"/>`).join('')}</g>`;
const ground = () => {
  const c = { sky: [[0, '#2577c4'], [.6, '#6db4ea'], [1, '#d2ebfa']], stand: '#33425f', tier: '#475878', roof: '#e9eff6', edge: '#b4c2d3', turf: ['#46a04a', '#3a9041'], line: '#fff', metal: '#8494a8', lamp: '#f4f8fc' };
  const banner = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${f ? -s : s} ${s})"><path d="M0 44V-46" stroke="#d8dee8" stroke-width="4" stroke-linecap="round"/><path fill="${NAVY}" d="M2-46Q20-56 38-46T74-46V-32Q56-22 38-32T2-32Z"/><path fill="${RED}" d="M2-32Q20-42 38-32T74-32V-18Q56-8 38-18T2-18Z"/><path fill="${GOLD}" d="M2-18Q20-28 38-18T74-18V-4Q56 6 38-4T2-4Z"/></g>`;
  const cloud = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".85" d="M-90 20Q-100-8-66-10-60-40-26-34-6-62 26-42 58-48 62-16 98-16 92 20Z"/>`;
  const post = (x, h, main) => `<path d="M${x} 646V${646 - h}" stroke="#fbfcfe" stroke-width="${main ? 11 : 9}" stroke-linecap="round"/><path d="M${x + 3} 646V${646 - h}" stroke="#93a2b6" stroke-width="3" stroke-linecap="round"/><rect x="${x - 11}" y="572" width="22" height="78" rx="7" fill="${main ? RED : NAVY}"/><path fill="${GOLD}" d="M${x - 11} 590h22v7h-22zM${x - 11} 625h22v7h-22z"/>`;
  const sign = (x, y, turn) => `<text x="${x}" y="${y}" transform="rotate(${turn} ${x} ${y})" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="25" letter-spacing="9" fill="${GOLD}">TWELVE</text>`;
  return `<defs>${grad('a', c.sky)}${grad('t', [[0, '#000', .3], [.3, '#000', 0], [1, '#000', .18]])}</defs>${fill('a')}
    ${cloud(330, 130, 1.1) + cloud(1230, 170, 1.3) + cloud(520, 220, .6)}
    ${lightTower(110, 1.1, c.metal, c.lamp)}${lightTower(650, .8, c.metal, c.lamp)}${lightTower(950, .8, c.metal, c.lamp)}${lightTower(1490, 1.1, c.metal, c.lamp)}
    <path fill="${c.stand}" d="M0 318Q800 452 1600 318V620H0Z"/><path fill="${c.tier}" d="M0 344Q800 474 1600 344V600H0Z"/>${crowdOf([NAVY, RED, GOLD, NAVY, '#eef2f7', RED, '#27428a', GOLD])}
    ${range(9).map(i => { const x = 40 + i * 190; return `<path d="M${x} ${330 + 66 * (1 - rise(x))}V${430 + 60 * (1 - rise(x))}" stroke="${c.edge}" stroke-width="5"/>`; }).join('')}
    <path fill="#000" opacity=".28" d="M0 330Q800 462 1600 330V352Q800 486 0 352Z"/><path fill="${c.roof}" d="M0 276Q800 410 1600 276V332Q800 464 0 332Z"/><path d="M0 330Q800 462 1600 330" fill="none" stroke="${RED}" stroke-width="7"/><path d="M0 321Q800 453 1600 321" fill="none" stroke="${GOLD}" stroke-width="5"/>
    ${banner(150, 470, 1)}${banner(480, 500, .85, true)}${banner(1120, 500, .85)}${banner(1500, 470, 1, true)}
    <path fill="${c.turf[0]}" d="M0 600Q800 644 1600 600V900H0Z"/>${range(10).map(i => { const a = i * 160, b = a + 80, f = x => (x - 800) * 1.7 + 800; return `<path fill="${c.turf[1]}" d="M${a} 600H${b}L${f(b)} 900H${f(a)}Z"/>`; }).join('')}<path fill="url(#t)" d="M0 600Q800 644 1600 600V900H0Z"/>
    <path fill="${NAVY}" d="M0 548Q800 604 1600 548V602Q800 646 0 602Z"/><path d="M0 549Q800 605 1600 549" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>${sign(166, 594, 2.9)}${sign(1400, 595, -2.7)}
    <path d="M0 634Q800 676 1600 634M728 655 700 716H900L872 655M330 900Q800 640 1270 900" fill="none" stroke="${c.line}" stroke-width="6" stroke-linejoin="round" opacity=".85"/>
    ${post(596, 230)}${post(728, 430, true)}${post(872, 430, true)}${post(1004, 230)}
    <ellipse cx="322" cy="852" rx="112" ry="14" fill="#000" opacity=".28"/>
    ${player({ x: 338, y: 690, id: 'j2', jumper: chevrons, shorts: '#15171c', sock: '#15171c', edge: '#15171c', skin: '#d9a47c', hair: '#5a3a22', number: 7, arms: [['M-25-20-44 4-30 26', -28, 28], ['M25-20 47 0 38 28', 37, 30]], legs: [['M-12 60-24 96', 'M-24 96-20 142', -21, 150, 4], ['M12 60 27 94', 'M27 94 24 142', 25, 150, -4]] })}
    ${player({ x: 280, y: 520, id: 'j1', jumper: hoops, shorts: NAVY, sock: RED, skin: '#a8714b', hair: '#1c1512', number: 12, ink: '#ffd21f', arms: [['M-24-22-36-62-19-104', -18, -108], ['M24-22 38-62 23-104', 22, -108]], legs: [['M-13 60-46 82', 'M-46 82-42 128', -42, 136, 14], ['M13 60 44 70', 'M44 70 42 108', 43, 116, -8]] })}
    <g transform="translate(282 392) rotate(-35) scale(1.75) translate(-20 -20)">${RED_BALL}</g><path d="M254 408Q258 398 264 396M310 408Q306 398 300 396" stroke="#a8714b" stroke-width="9" stroke-linecap="round" fill="none"/>
    <g transform="translate(1330 728)"><ellipse cx="0" cy="124" rx="66" ry="11" fill="#000" opacity=".28"/>${limb('M-12 40V108M12 40V108', '#1d2740', 21)}<path fill="#11182a" d="M-26 116Q-24 104-12 104H-2V118H-26ZM26 116Q24 104 12 104H2V118H26Z"/>
      ${limb('M-24-20-54 4-92-22', '#f6f8fb', 17)}${limb('M24-20 54 4 92-22', '#f6f8fb', 17)}<path fill="#f6f8fb" d="M-29-22Q-22-34-9-35H9Q22-34 29-22L30 60H-30Z"/><path fill="#000" opacity=".1" d="M10-34Q22-33 29-22L30 60H14Z"/><path fill="${NAVY}" d="M-9-35 0-18 9-35Z"/><path fill="${RED}" d="M-3-27H3L4-6 0 0-4-6Z"/><path d="M0 2V58M-20 24H-9M9 24H20" stroke="#b9c4d2" stroke-width="3"/>
      <path fill="#d9a47c" d="M-7-44H7V-32H-7Z"/><ellipse cx="0" cy="-54" rx="15" ry="17" fill="#e6b38c"/><circle cx="-5.5" cy="-54" r="1.9" fill="#1c2233"/><circle cx="5.5" cy="-54" r="1.9" fill="#1c2233"/><path d="M-5-45Q0-41 5-45" stroke="#8a4a35" stroke-width="2.2" fill="none" stroke-linecap="round"/><path fill="#f6f8fb" d="M-31-60Q0-72 31-60 20-66 15-68 14-84 0-84T-15-68Q-20-66-31-60Z"/><path d="M-15-68Q0-73 15-68" stroke="${NAVY}" stroke-width="6" fill="none"/>
      ${[1, -1].map(s => `<g transform="scale(${s} 1)"><path d="M92-12 108-92" stroke="#8a6a45" stroke-width="5" stroke-linecap="round"/><path fill="#fff" stroke="#c0cad8" stroke-width="2" d="M108-92Q124-102 138-90T166-88L158-50Q144-44 130-54T100-54Z"/><circle cx="92" cy="-20" r="8" fill="#e6b38c"/></g>`).join('')}</g>
    `;
};
// Gridiron under lights, in charcoal and orange. Made-up teams, with no league or club logos.
const ORANGE = '#ff7a1f', COAL = '#23262e';
const gridder = ({ x, y, id, shirt, trim, pants, helmet, skin, number, arms, legs }) => `<g transform="translate(${x} ${y})">
  ${legs.map(([thigh, shin, bx, by, turn]) => limb(shin, trim, 18) + limb(thigh, pants, 26) + `<g transform="translate(${bx} ${by}) rotate(${turn})"><path fill="#f4f6f9" d="M-10-7H10L12 8Q0 14-12 8Z"/><path d="M-10 3H10" stroke="${trim}" stroke-width="3"/><path d="M-9 13V17M0 14V18M9 13V17" stroke="#aeb6c2" stroke-width="3"/></g>`).join('')}
  <path fill="${pants}" d="M-24 32H24L27 62Q14 68 5 62L0 50-5 62Q-14 68-27 62Z"/><path fill="${trim}" d="M-24 33H24V39H-24Z"/>
  ${arms.map(([sleeve, fore, hx, hy]) => limb(fore, skin, 14) + limb(sleeve, shirt, 21) + `<circle cx="${hx}" cy="${hy}" r="9.5" fill="${trim}"/>`).join('')}
  <clipPath id="${id}"><path d="M-37-20Q-38-36-20-38H20Q38-36 37-20L25-6 23 36H-23L-25-6Z"/></clipPath><g clip-path="url(#${id})"><path fill="${shirt}" d="M-40-40H40V40H-40Z"/><path fill="${trim}" d="M-40-40H-29V-4H-40ZM29-40H40V-4H29Z"/><path fill="#000" opacity=".14" d="M10-40H40V40H13Q5 0 10-40Z"/></g>
  <text x="0" y="20" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="35" fill="${trim}" stroke="${COAL}" stroke-width="4" paint-order="stroke">${number}</text>
  <path fill="${helmet}" d="M-19-46Q-22-78 0-79 22-78 19-46 14-35 0-35-14-35-19-46Z"/><path fill="#000" opacity=".15" d="M7-78Q21-74 19-46 15-37 5-35 13-55 7-78Z"/><path fill="${trim}" d="M-4-79H4V-36H-4Z"/><path d="M-12-68Q-8-74-7-74" stroke="#fff" stroke-width="3.5" opacity=".5" stroke-linecap="round"/></g>`;
const gridiron = () => {
  const lines = [[652, 2.5], [676, 3], [708, 3.6], [750, 4.4], [806, 5.4], [880, 6.5]], side = (y, k) => 800 + k * (330 + (y - 620) * 1.95);
  return `<defs>${grad('a', [[0, '#0a0c13'], [.5, '#1c2233'], [1, '#39415a']])}${grad('e', [[0, '#2a7a3c'], [1, '#1b5c2c']])}${glow('g', '#fff1d8')}</defs>${fill('a')}
    ${range(40).map(i => `<circle cx="${spot(i, 5, 1600)}" cy="${spot(i, 9, 240)}" r="${.8 + i % 3 * .5}" fill="#fff" opacity=".5"/>`).join('')}
    ${lightTower(110, 1.1, '#4a5162', '#fffbe8', true)}${lightTower(650, .8, '#4a5162', '#fffbe8', true)}${lightTower(950, .8, '#4a5162', '#fffbe8', true)}${lightTower(1490, 1.1, '#4a5162', '#fffbe8', true)}
    <path d="M250 330V200M390 330V200" stroke="#4a5162" stroke-width="10"/><rect x="196" y="120" width="248" height="132" rx="10" fill="#4a5162"/><rect x="206" y="130" width="228" height="112" rx="5" fill="#0d0f14"/><g text-anchor="middle" font-family="Arial, sans-serif" font-weight="800"><text x="320" y="172" font-size="32" letter-spacing="7" fill="${ORANGE}">TWELVE</text><text x="320" y="222" font-size="38" fill="#fff4d6">1st &amp; 12</text></g>
    <path fill="#171a22" d="M0 304Q800 440 1600 304V620H0Z"/><path fill="#272c39" d="M0 338Q800 468 1600 338V600H0Z"/>${crowdOf([ORANGE, COAL, '#f1f3f6', ORANGE, '#8d95a5', '#c9501a', '#f1f3f6', '#4b5264'], .88)}
    <path fill="#0d0f14" d="M0 300Q800 436 1600 300V336Q800 468 0 336Z"/><path d="M0 337Q800 469 1600 337" fill="none" stroke="${ORANGE}" stroke-width="6"/><path d="M0 318Q800 452 1600 318" fill="none" stroke="#ffc78f" stroke-width="5" stroke-dasharray="5 13"/>
    <path fill="url(#e)" d="M0 598H1600V900H0Z"/>${lines.slice(0, -1).map(([y], i) => (i % 2 ? '' : `<path fill="#fff" opacity=".05" d="M0 ${y}H1600V${lines[i + 1][0]}H0Z"/>`)).join('')}
    <path fill="${ORANGE}" d="M${side(622, -1)} 622H${side(622, 1)}L${side(652, 1)} 652H${side(652, -1)}Z"/>
    <g stroke="#f4faf5" opacity=".88">${lines.map(([y, w]) => `<path d="M${side(y, -1)} ${y}H${side(y, 1)}" stroke-width="${w}"/>`).join('')}${range(18).map(i => { const y = 660 + i * i * .78, s = .5 + (y - 620) / 260; return [-1, 1].map(k => `<path d="M${800 + k * (82 + (y - 620) * .6)} ${y}h${14 * s}" stroke-width="${2 + s * 2}"/>`).join(''); }).join('')}<path d="M${side(622, -1)} 622L${side(900, -1)} 900M${side(622, 1)} 622L${side(900, 1)} 900" stroke-width="9" fill="none"/></g>
    <path fill="#14161c" d="M0 556Q800 606 1600 556V604Q800 640 0 604Z"/><path d="M0 557Q800 607 1600 557" fill="none" stroke="${ORANGE}" stroke-width="4"/>
    <g stroke-linecap="round" fill="none"><path d="M800 640V500M690 500H910M690 500V318M910 500V318" stroke="#ffd23c" stroke-width="11"/><path d="M803 640V503M693 498V318M913 498V318" stroke="#c99612" stroke-width="3"/><path d="M690 318 712 326M910 318 932 326" stroke="${ORANGE}" stroke-width="6"/></g><rect x="787" y="574" width="26" height="70" rx="8" fill="${ORANGE}"/>
    <ellipse cx="330" cy="852" rx="120" ry="14" fill="#000" opacity=".3"/>
    ${gridder({ x: 372, y: 706, id: 'g2', shirt: '#f2f5f9', trim: '#2f7fc1', pants: '#2f7fc1', helmet: '#f2f5f9', skin: '#8a5a3c', number: 24, arms: [['M-28-24-50-38', 'M-50-38-62-74', -63, -80], ['M28-24 48-6', 'M48-6 60 24', 61, 30]], legs: [['M-12 54-34 82', 'M-34 82-40 126', -41, 134, 6], ['M12 54 28 84', 'M28 84 38 126', 40, 134, -8]] })}
    ${gridder({ x: 268, y: 560, id: 'g1', shirt: ORANGE, trim: '#ffffff', pants: '#3a3f4c', helmet: ORANGE, skin: '#b97e56', number: 12, arms: [['M-28-24-40-60', 'M-40-60-22-100', -20, -106], ['M28-24 44-56', 'M44-56 24-100', 21, -106]], legs: [['M-12 54-46 78', 'M-46 78-72 114', -76, 121, 32], ['M12 54 34 88', 'M34 88 22 130', 21, 138, 4]] })}
    <g transform="translate(270 436) rotate(-48) scale(1.7) translate(-20 -20)">${PIGSKIN}</g>
    <g transform="translate(1330 742)"><ellipse cx="0" cy="112" rx="62" ry="11" fill="#000" opacity=".3"/>${limb('M-12 40V98M12 40V98', '#14161c', 21)}<path d="M-21 42V96M21 42V96" stroke="#f4f6f9" stroke-width="3"/><path fill="#0a0b0f" d="M-26 105Q-24 93-12 93H-2V107H-26ZM26 105Q24 93 12 93H2V107H26Z"/>
      <clipPath id="ref"><path d="M-30-20Q-30-34-14-35H14Q30-34 30-20L25 44H-25Z"/></clipPath><g clip-path="url(#ref)"><path fill="#f6f8fb" d="M-40-40H40V50H-40Z"/>${range(6).map(i => `<path fill="#14161c" d="M${-33 + i * 12}-40h6V50h-6z"/>`).join('')}<path fill="#000" opacity=".1" d="M10-40H40V50H12Z"/></g><path fill="#14161c" d="M-25 40H25V47H-25Z"/>
      ${[-1, 1].map(s => `<g transform="scale(${s} 1)">${stroke('M25-24 37-58', '#f6f8fb', 18)}<path d="M23-34 39-28M27-46 43-40" stroke="#14161c" stroke-width="5"/>${limb('M37-60 35-94', '#e6b38c', 12)}<path fill="#e6b38c" d="M28-94V-112Q35-120 42-112V-94Z"/></g>`).join('')}
      <path fill="#d9a47c" d="M-7-44H7V-32H-7Z"/><ellipse cx="0" cy="-54" rx="15" ry="17" fill="#e6b38c"/><circle cx="-5.5" cy="-53" r="1.9" fill="#1c2233"/><circle cx="5.5" cy="-53" r="1.9" fill="#1c2233"/><ellipse cx="0" cy="-44" rx="4.5" ry="3.5" fill="#8a3a2c"/><path fill="#f6f8fb" d="M-16-60Q-17-77 0-77T16-60Q0-66-16-60Z"/><path fill="#d9dee6" d="M-16-60Q0-68 16-60 12-55 0-57-12-55-16-60Z"/></g>
    `;
};


// The bush at dusk: flowering gums, a kookaburra, a koala, and a swag and billy by the billabong.
const gumLeaf = (x, y, turn, s, c = '#6f9a7c') => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})"><path fill="${c}" d="M0 0Q16-13 42-6 64 1 78 24 54 13 34 14 12 14 0 0Z"/><path d="M3 1Q36-1 72 20" stroke="#fff" stroke-width="1.6" opacity=".28" fill="none"/></g>`;
const gumnut = (x, y, turn, s) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})"><path d="M0-22V-10" stroke="#7a5236" stroke-width="4" stroke-linecap="round"/><path fill="#a06d45" d="M-9 11Q-14-3-6-11H6Q14-3 9 11Z"/><path fill="#000" opacity=".14" d="M2-11H6Q14-3 9 11H4Q8-2 2-11Z"/><ellipse cx="0" cy="11" rx="10" ry="4" fill="#c8935f"/><ellipse cx="0" cy="11" rx="6" ry="2.2" fill="#5a3823"/></g>`;
const bloom = (x, y, s, kind = PINK_BLOOM) => `<g transform="translate(${x} ${y}) scale(${s}) translate(-20 -20)">${kind}</g>`;
const spray = (x, y, s, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path d="M-20-10Q60 20 150 60M60 18Q84 60 86 104" stroke="#7a5236" stroke-width="6" fill="none" stroke-linecap="round"/>
  ${[[20, 4, 62, 1, '#5d8a6e'], [48, 14, 112, 1.05, '#7fa98a'], [84, 32, -22, 1, '#8fb698'], [112, 42, 78, .95, '#5d8a6e'], [150, 60, 28, 1, '#7fa98a'], [146, 58, 84, .9, '#6f9a7c'], [86, 100, 118, .8, '#8fb698'], [86, 104, 58, .9, '#5d8a6e'], [10, 0, 130, .9, '#8fb698']].map(l => gumLeaf(...l)).join('')}
  ${gumnut(124, 78, 8, .9)}${gumnut(104, 74, 24, .8)}${bloom(62, 34, 1.7)}${bloom(100, 126, 1.45, CORAL_BLOOM)}${bloom(28, 40, 1.25, CORAL_BLOOM)}</g>`;
// Perched, about 100 x 92, feet at (44, 90)
const KOOKABURRA = `<path fill="#6b4630" d="M22 66 3 83Q1 91 10 93L33 80Z"/><path d="M14.5 76.5 21 84.5M8.5 81.5 14.5 89" stroke="#e9d7bd" stroke-width="2.8"/><path d="M38 78V89M50 77V89" stroke="#8a7a66" stroke-width="4" stroke-linecap="round"/><path fill="#f6eddc" d="M18 72Q12 44 38 32 62 28 69 46 73 67 53 79 32 86 18 72Z"/><path fill="#6b4630" d="M15 73Q11 45 38 37 52 44 48 59 40 77 15 73Z"/><path fill="#6cb8d8" d="M23 58Q31 48 45 50L43 57Q33 57 24 64Z"/><path d="M20 69Q32 69 41 61" stroke="#8d6547" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path fill="#f6eddc" d="M34 26Q34 6 56 5 76 6 77 24 76 42 56 43 35 42 34 26Z"/><path fill="#7a5238" d="M36 18Q42 3 60 5 68 6 72 12 58 10 50 14 42 17 37 27Z"/><path fill="#6b4630" d="M41 28Q55 17 76 21L76 27Q58 25 44 36Z"/><circle cx="63" cy="22" r="4.2" fill="#1d1613"/><circle cx="64.5" cy="20.5" r="1.4" fill="#fff"/><path fill="#3d3a40" d="M75 15Q94 17 104 26L76 28Z"/><path fill="#d8b48a" d="M76 28.5 101 28Q92 36 75 36Z"/>`;
// Cuddling a branch, about 90 x 100
const KOALA = `<path fill="#8d939c" d="M20 60Q14 98 42 102 74 104 76 78 76 52 50 50 28 48 20 60Z"/><path fill="#dfe1e3" d="M34 70Q32 94 46 96 60 94 58 70Z"/>${KOALA_FACE}`;
const bush = () => {
  const clump = (x, y, s, c, hi) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${c}" d="M-100 24Q-128-8-92-28-84-62-44-54-20-86 20-66 62-80 78-46 118-38 108-4 118 30 76 32 40 50 0 36-50 52-100 24Z"/><path fill="${hi}" d="M-84-12Q-76-44-42-38-18-66 16-50 50-60 64-34 34-34 14-22-16-32-34-14-58-24-84-12Z"/></g>`;
  // Smooth pale trunks with patches of peeling bark
  const gum = (x, y, s, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path fill="#efe3d2" d="M-34 0Q-16-120-22-230-34-300-86-352L-74-362Q-22-322-4-268 4-330-8-420L8-424Q22-350 20-262 48-300 92-318L98-306Q46-276 26-206 14-110 40 0Z"/><path fill="#c9a98f" opacity=".75" d="M14 0Q-2-110 12-206L26-206Q14-110 40 0Z"/><path fill="#d99b7e" opacity=".7" d="M-12-60Q-2-84-6-112-18-96-12-60ZM-14-168Q-4-184-8-214-20-200-14-168ZM2-300Q10-320 4-350-4-330 2-300Z"/>
    ${clump(-92, -386, .95, '#4f7a66', '#76a085')}${clump(100, -344, .85, '#4f7a66', '#76a085')}${clump(6, -462, 1.15, '#5b8871', '#86b092')}${[[-120, -400], [-60, -372], [110, -360], [70, -330], [-30, -486], [40, -450], [10, -510]].map(([a, b], i) => bloom(a, b, .62, i % 2 ? CORAL_BLOOM : PINK_BLOOM)).join('')}</g>`;
  const roo = (x, y, s, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})" fill="#6e4030"><path d="M22-14Q48 6 84-2 50 14 14 0Z"/><path d="M-10-58Q22-60 28-22 30 0 6 0H-14V-6H-2Q-16-24-10-58Z"/><path d="M-10-56Q-20-76-28-80-42-78-44-86-38-94-28-94L-30-110-22-96-16-110-15-92Q-4-80 6-56Z"/><path d="M-8-50-22-34" stroke="#6e4030" stroke-width="6" stroke-linecap="round"/></g>`;
  const tuft = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M-20 0Q-22-20-34-30-14-22-10-8-12-30-18-44-2-28 0-8 4-30 14-46 12-24 10-6 18-22 34-28 22-14 20 0Z"/>`;
  return `<defs>${grad('a', [[0, '#2f5b7c'], [.26, '#6f86a0'], [.46, '#eaa27c'], [.62, '#fbd49b']])}${grad('e', [[0, '#c9763f'], [.45, '#a4532f'], [1, '#6d3323']])}${grad('w', [[0, '#f3bd90'], [.5, '#7fa3ae'], [1, '#43707f']])}${glow('g', '#ffe2a0')}${glow('f', '#ff9a3c')}</defs>${fill('a')}
    <circle cx="1120" cy="400" r="330" fill="url(#g)" opacity=".75"/><circle cx="1120" cy="400" r="66" fill="#fff0c4"/>
    <g fill="#ffd9bd" opacity=".55"><path d="M120 150Q300 118 470 148 320 168 120 150ZM1130 120Q1330 92 1540 128 1340 146 1130 120ZM300 250Q430 232 560 252 440 266 300 250Z"/></g>
    <path fill="#8f93b0" d="M0 500Q160 420 330 470 480 400 640 460 800 420 960 470 1140 410 1300 460 1450 420 1600 480V700H0Z"/><path fill="#6d8189" d="M0 548Q200 480 420 536 640 484 860 536 1100 490 1320 534 1480 500 1600 540V720H0Z"/><path fill="#547563" d="${'M0 590' + range(33).map(i => `Q${i * 50 + 12} ${548 + i * 37 % 26} ${i * 50 + 50} ${584 + i * 23 % 14}`).join('')}V720H0Z"/>
    <path fill="url(#e)" d="M0 606Q400 580 800 600T1600 596V900H0Z"/><path fill="url(#w)" d="M430 668Q520 628 800 632T1190 662Q1130 706 820 708T430 668Z"/><path d="M620 654H760M860 672H1010M700 686H800" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>
    ${roo(408, 652, .8, true)}${roo(486, 632, .58, false)}
    ${gum(560, 660, .5, true)}${gum(1040, 652, .46, false)}${gum(1500, 700, .95, true)}${gum(262, 800, 1.18, false)}
    <g transform="translate(216 376) scale(1.02)">${KOALA}<path d="M24 68Q32 82 44 80M70 68Q62 82 52 80" stroke="#7f858e" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M30 101H40M56 101H66" stroke="#7f858e" stroke-width="13" stroke-linecap="round"/></g>${gumLeaf(262, 458, -52, .5, '#8fb698')}${gumLeaf(262, 458, -100, .45, '#6f9a7c')}
    <path fill="#8a4329" d="M0 800Q360 756 800 790T1600 778V900H0Z"/><path fill="#6d3323" opacity=".7" d="M0 862Q500 830 900 862T1600 850V900H0Z"/>
    ${[[80, 850, 1.1], [420, 842, 1], [560, 872, .8], [1020, 868, .8], [1130, 846, 1], [1540, 846, 1.2], [226, 806, .8], [306, 808, .9]].map(([x, y, s], i) => tuft(x, y, s, i % 2 ? '#b98a4a' : '#8f9a5c')).join('')}
    <circle cx="1300" cy="780" r="190" fill="url(#f)" opacity=".5"/><path d="M1236 830 1300 660 1364 830M1300 662V716" stroke="#5a3823" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M1278 726Q1300 700 1322 726" stroke="#3a3f46" stroke-width="4" fill="none"/><path fill="#59626c" d="M1276 726H1324L1320 770H1280Z"/><path fill="#8c97a3" d="M1282 730H1291L1292 766H1285Z"/><ellipse cx="1300" cy="726" rx="24" ry="5" fill="#2c3137"/>
    <path fill="#f2682c" d="M1262 830Q1254 800 1276 786 1278 800 1286 802 1284 778 1304 768 1304 788 1318 796 1322 788 1320 780 1346 800 1336 830Z"/><path fill="#ffd25a" d="M1278 830Q1274 812 1288 804 1292 814 1298 812 1298 798 1306 792 1308 808 1320 812 1326 822 1320 830Z"/><path d="M1254 838 1346 824M1256 824 1344 840" stroke="#5a3823" stroke-width="13" stroke-linecap="round"/>
    <g transform="translate(1440 822)"><path fill="#6f7f5c" d="M-60-24Q-72 0-60 24H52V-24Z"/><path fill="#000" opacity=".15" d="M-65 4H52V24H-60Q-64 14-65 4Z"/><ellipse cx="52" cy="0" rx="13" ry="24" fill="#8f9f78"/><path d="M52-14Q60-8 60 0T52 12Q46 8 47 0T52-6" stroke="#55633f" stroke-width="3" fill="none"/><path d="M-32-25V25M18-25V25" stroke="#7a4a2a" stroke-width="7"/><path d="M-32-24Q-8-52 18-24" stroke="#7a4a2a" stroke-width="5" fill="none"/></g>
    ${spray(600, -14, .6, false)}${spray(1000, -14, .6, true)}${spray(20, -10, 1.25, false)}${spray(1590, -10, 1.25, true)}
    `;
};

// A quilt on the wall above a sewing table
const quilting = () => {
  const C = ['#b8495c', '#2f7f7a', '#d79a3a', '#f0dfc0', '#4a6d94', '#8a5a78'], pick = n => C[(n % 6 + 6) % 6], q = 160;
  const kinds = [
    (a, b) => range(4).map(i => `<g transform="rotate(${i * 90} 80 80)"><path fill="${a}" d="M80 80 48 48 80 14Z"/><path fill="${b}" d="M80 80 112 48 80 14Z"/><path fill="${a}" d="M8 8H46V46H8Z" opacity=".55"/></g>`).join(''), // star
    (a, b) => range(4).map(i => `<g transform="rotate(${i * 90} 80 80)"><path fill="${i % 2 ? b : a}" d="M80 80V12L146 12Z"/></g>`).join(''), // pinwheel
    (a, b) => range(3).map(i => `<path fill="${i % 2 ? b : a}" d="M12 ${54 + i * 46} 80 ${14 + i * 46} 148 ${54 + i * 46}Z"/>`).join(''), // flying geese
    (a, b) => `<path fill="${a}" d="M80 136Q24 98 28 62 34 34 60 38 74 42 80 56 86 42 100 38 126 34 132 62 136 98 80 136Z"/><path d="M80 122Q38 92 41 64 46 48 60 51 74 56 80 74 86 56 100 51 114 48 119 64 122 92 80 122Z" fill="none" stroke="#fff3e0" stroke-width="3" stroke-dasharray="8 6"/>`, // heart
    (a, b) => range(9).map(i => `<path fill="${i % 2 ? a : b}" d="M${11 + i % 3 * 46} ${11 + (i / 3 | 0) * 46}h46v46h-46z"/>`).join('')]; // nine patch
  const block = (c, r) => { const n = c * 2 + r * 3, bg = (c + r) % 2 ? '#efe0c4' : pick(n + 1), a = pick(n), b = pick(n + 2), safe = x => (x === bg || (bg === '#efe0c4' && x === '#f0dfc0') ? '#6d4a3a' : x); return `<g transform="translate(${c * q} ${r * q - 10})"><path fill="${bg}" d="M0 0H160V160H0Z"/>${kinds[(c * 3 + r * 2) % 5](safe(a), safe(b))}<path d="M5 5H155V155H5Z" fill="none" stroke="#fff6e4" stroke-width="2.5" stroke-dasharray="9 7" opacity=".75"/></g>`; };
  const reel = (x, y, s, c, d) => `<g transform="translate(${x} ${y}) scale(${s})">${spool(c, d)}</g>`;
  const folded = [['#b8495c', 0], ['#efe0c4', 8], ['#2f7f7a', -6], ['#d79a3a', 5], ['#4a6d94', -3]];
  return `<defs>${grad('a', [[0, '#8a5636'], [1, '#5a3320']])}${grad('t', [[0, '#2a1610', .62], [.4, '#2a1610', .46], [1, '#2a1610', .4]])}${grad('m', [[0, '#48b5ac'], [1, '#24706b']])}${glow('g', '#ffe3a8')}</defs>
    ${range(10).map(c => range(4).map(r => block(c, r)).join('')).join('')}<path fill="url(#t)" d="M0 0H1600V640H0Z"/><path fill="#7a3546" d="M0 612H1600V640H0Z"/><path d="M0 626H1600" stroke="#fff6e4" stroke-width="2.5" stroke-dasharray="10 8" opacity=".6"/>
    <path fill="#000" opacity=".25" d="M0 640H1600V664H0Z"/><path fill="url(#a)" d="M0 654H1600V900H0Z"/><path fill="#a86c44" d="M0 654H1600V663H0Z"/><path d="M0 716Q400 704 800 718T1600 710M0 790Q500 804 900 788T1600 796M0 860Q300 850 760 864T1600 856" stroke="#3f2114" stroke-width="3" fill="none" opacity=".35"/>
    <g transform="translate(110 838)">${folded.map(([c, x], i) => `<g transform="translate(${x} ${-i * 34})"><path fill="${c}" d="M0-32H216Q230-32 230-16T216 0H0Q-8-16 0-32Z"/><path d="M4-16H214" stroke="#000" stroke-width="2.5" opacity=".18"/><path d="M8-26H210" stroke="#fff6e4" stroke-width="2" stroke-dasharray="7 6" opacity=".6"/></g>`).join('')}</g><ellipse cx="226" cy="842" rx="140" ry="10" fill="#000" opacity=".25"/>
    <g transform="translate(176 590) scale(2.2)">${PINCUSHION}</g>${reel(372, 756, 2.2, '#e0566a', '#a93348')}${reel(446, 772, 1.8, '#48bab2', '#23766f')}
    <ellipse cx="1300" cy="842" rx="205" ry="13" fill="#000" opacity=".28"/><g transform="translate(1118 615) scale(.92)">
      <path fill="#7a4a2c" d="M0 214H400Q410 214 410 226V242H-10V226Q-10 214 0 214Z"/><path fill="#94603c" d="M-10 226H410V231H-10Z"/>
      <path fill="url(#m)" d="M36 214V196H262V96H112Q104 96 104 106V128H60V84Q60 40 104 40H318Q352 40 352 74V214Z"/><path fill="#1b5a55" opacity=".5" d="M318 40Q352 40 352 74V214H322Z"/>
      <path d="M70 58Q82 50 104 50H300" stroke="#c9fff6" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/><path fill="#dfe6ee" d="M74 128H90V166H74Z"/><path d="M82 166V196" stroke="#dfe6ee" stroke-width="4"/><path fill="#aab4bf" d="M66 188H98V196H66Z"/>
      <circle cx="366" cy="92" r="32" fill="#c98f55"/><circle cx="366" cy="92" r="20" fill="#94603c"/><circle cx="366" cy="92" r="6" fill="#f0dfc0"/><g transform="translate(196 -2) scale(1.15)">${spool('#e8a93c', '#b97a1c')}</g><path d="M219 12Q150 6 100 40L84 132" stroke="#ffd98a" stroke-width="2.5" fill="none"/>
      <g transform="translate(168 48) scale(.95)">${PATCH}</g><path fill="#efe0c4" d="M-60 196H196V210H-60Z"/><path fill="#b8495c" d="M-60 196H-10V210H-60ZM40 196H90V210H40ZM140 196H196V210H140Z"/><path d="M-60 203H78" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 5"/></g>
    `;
};
// A late night at the keyboard: an editor, a terminal, and a rubber duck to explain the bug to
const coding = () => {
  const K = '#ff7ad9', F = '#6cb6ff', V = '#e6edf3', N = '#ffb454', G = '#46e58b', D = '#6e8a7c';
  const win = (x, y, w, h, title, lines, size = 21) => `<g transform="translate(${x} ${y})"><rect x="6" y="10" width="${w}" height="${h}" rx="14" fill="#000" opacity=".4"/><rect width="${w}" height="${h}" rx="14" fill="#0e1613" stroke="#2f5a45" stroke-width="2"/><path fill="#18251f" d="M14 1H${w - 14}Q${w - 1} 1 ${w - 1} 14V38H1V14Q1 1 14 1Z"/><circle cx="22" cy="20" r="6.5" fill="#ff5f57"/><circle cx="43" cy="20" r="6.5" fill="#febc2e"/><circle cx="64" cy="20" r="6.5" fill="#28c840"/><text x="${w / 2}" y="26" text-anchor="middle" font-family="monospace" font-size="16" fill="${D}">${title}</text>
    ${lines.map((l, i) => `<text x="22" y="${72 + i * size * 1.5}" font-family="monospace" font-size="${size}" xml:space="preserve">${l.map(([t, c]) => `<tspan fill="${c}">${t}</tspan>`).join('')}</text>`).join('')}</g>`;
  const widths = [90, 150, 60, 120, 200, 80, 110], tones = [K, F, V, N, G, D];
  const faint = range(24).filter(r => r !== 1).map(r => { let x = 40 + r * 7 % 4 * 44; return range(11).map(i => { const w = widths[(r * 3 + i * 5) % 7], out = `<rect x="${x}" y="${20 + r * 34}" width="${w}" height="9" rx="4.5" fill="${tones[(r * 5 + i * 7) % 6]}"/>`; x += w + 18 + (r * i) % 3 * 40; return x < 1640 ? out : ''; }).join(''); }).join('');
  return `<defs>${grad('a', [[0, '#050a08'], [.6, '#0b1713'], [1, '#12271f']])}${grad('d', [[0, '#26352f'], [1, '#111a16']])}${glow('g', '#46e58b')}</defs>${fill('a')}<g opacity=".14">${faint}</g>
    <circle cx="260" cy="380" r="420" fill="url(#g)" opacity=".22"/><circle cx="1340" cy="640" r="380" fill="url(#g)" opacity=".2"/><path fill="url(#d)" d="M0 744H1600V900H0Z"/><path d="M0 745H1600" stroke="#46e58b" stroke-width="3" opacity=".5"/>
    ${win(100, 190, 412, 392, 'twelve.js', [[['function ', K], ['turn', F], ['() {', V]], [['  let ', K], ['tile = ', V], ['draw', F], ['();', V]], [['  // wishful thinking', D]], [['  if ', K], ['(tile &lt;= ', V], ['4', N], [')', V]], [['    keep', F], ['(tile);', V]], [['  else', K]], [['    discard', F], ['(tile);', V]], [['  return ', K], ["'your go'", G], [';', V]], [['}', V]]])}
    <path fill="#1c2a24" d="M236 582H316L330 742H222Z"/><path fill="#26382f" d="M176 738H376Q388 738 388 752H164Q164 738 176 738Z"/>
    ${win(1106, 660, 392, 176, 'terminal', [[['$ ', G], ['npm test', V]], [['✓ ', G], ['12 of 12 passed', V]], [['$ ', G], ['▮', G]]], 22)}
    <g transform="translate(440 716) scale(2.4)">${COFFEE}</g>
    <g transform="translate(108 794) scale(.82)"><path fill="#0a100d" d="M8 0H372L392 74H-12Z"/><path fill="#1b2a23" d="M8-6H372L390 64H-10Z"/>${range(4).map(r => range(12 - r % 2).map(i => `<rect x="${18 + i * 29 + r % 2 * 12}" y="${r * 15}" width="23" height="10" rx="3" fill="${(r * 7 + i * 5) % 13 === 0 ? G : (r + i * 3) % 11 === 0 ? K : '#3b5549'}"/>`).join('')).join('')}</g>
    `;
};
// A platform-game world of floating islands. Everything sits on a grid of ten.
const platform = () => {
  const P = 10, sq = (d, fill, more = '') => `<path fill="${fill}" d="${d}" ${more}/>`;
  const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h-${w}z`;
  const cloud = (x, y, s, o = 1) => `<g opacity="${o}">${pixels(['.....wwww........', '...wwwwwwww.www..', '..wwwwwwwwwwwwww.', '.wwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwww', '.sssssssssssssss.'], { w: '#fff', s: '#bfe0f7' }, s, x, y)}</g>`;
  const ridge = (base, rise, wide, k, fill) => { let d = `M0 900`; for (let x = 0; x < 1600; x += wide) { const h = base - Math.round((Math.sin(x / 210 + k) + Math.sin(x / 95 + k * 3) * .45 + 1.2) * rise / P) * P; d += `V${h}H${x + wide}`; } return sq(d + 'V900Z', fill); };
  // Grass on top, a jagged fringe under it, then earth narrowing to a point
  const island = (x, y, w, deep) => { let earth = '', dark = '', left = 0, right = w; for (let r = 0; r < deep; r++) { earth += box(x + left, y + 20 + r * P, right - left, P); dark += box(x + Math.max(left, right - 30), y + 20 + r * P, Math.min(30, right - left), P); left += P * (1 + (r * 7) % 3) * (r > 1 ? 1 : 0); right -= P * (1 + (r * 5 + 1) % 3) * (r > 1 ? 1 : 0); if (right - left < 20) break; }
    const n = w / P, fringe = range(n).map(i => (i * 5 + 2) % 7 < 3 ? box(x + i * P, y + 20, P, i % 2 ? 20 : 10) : '').join(''), stones = range(Math.floor(w / 60)).map(i => box(x + 20 + i * 60, y + 40, 20, 10)).join('');
    return sq(earth, '#c96f3b') + sq(dark, '#93472c') + sq(stones, '#e59a5a') + sq(box(x, y, w, 20) + fringe, '#4fc04a') + sq(box(x, y, w, 10), '#a5ec5c') + sq(box(x + w - 10, y + 10, 10, 10), '#2e8c44'); };
  const prop = (art, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
  const flower = (x, y, c) => pixels(['.c.', 'cyc', '.c.', '.g.', 'gg.'], { c, y: '#fff3a6', g: '#2e8c44' }, P, x, y - 50);
  // The tower at the end of the level
  const tower = (x, y) => sq(box(x + 30, y - 260, 140, 260), '#e9dcf5') + sq(box(x + 130, y - 260, 40, 260), '#b9a3d8') + sq(range(5).map(i => box(x + 50 + i % 2 * 50, y - 210 + i * 45, 30, 10)).join(''), '#cdb9e6')
    + sq(box(x + 10, y - 290, 180, 40) + [0, 60, 120].map(i => box(x + 10 + i, y - 320, 40, 30)).join('') + box(x + 170, y - 320, 20, 30), '#d3c0ea') + sq(box(x + 150, y - 290, 40, 40), '#9d84c4')
    + sq(box(x + 70, y - 80, 60, 80) + box(x + 80, y - 90, 40, 10), '#4b2f73') + sq(box(x + 80, y - 70, 40, 70), '#2b1a4a') + sq(box(x + 85, y - 200, 30, 50), '#ffd86b') + sq(box(x + 95, y - 200, 10, 50) + box(x + 85, y - 180, 30, 10), '#8a68b8')
    + sq(box(x + 95, y - 420, 10, 110), '#f4f0ff') + pixels(['ttttttt.', 'tttyttttt', 'ttyyyttt.', 'tttytttt', 'ttttttt..'], { t: '#17b3a2', y: '#ffe88a' }, P, x + 105, y - 420);
  const fall = (x, y, h) => sq(box(x, y, 60, h), '#58c8ee') + sq(box(x + 10, y, 10, h) + box(x + 40, y, 10, h), '#c9f4ff') + sq(range(Math.floor(h / 50)).map(i => box(x + 20 + i % 2 * 30, y + 20 + i * 50, 10, 20)).join(''), '#eefcff');
  const chest = (x, y) => pixels(['.kkkkkkkkkkkk.', 'kbbbbbbbbbbbbk', 'kbyybbbbbbyybk', 'kbyybbbbbbyybk', 'kkkkkkyykkkkkk', 'kddyydyydyyddk', 'kddyyddddyyddk', 'kddyyddddyyddk', 'kkkkkkkkkkkkkk'], { k: '#241538', b: '#c0632a', d: '#8f431c', y: '#ffd23f' }, 9, x, y - 81);
  const ground = sq(box(0, 780, 1600, 120), '#c96f3b') + sq(range(40).map(i => box((i * 130 + Math.floor(i / 12) * 70) % 1600, 820 + Math.floor(i / 12) * 30, 40, 10)).join(''), '#e59a5a') + sq(range(30).map(i => box((i * 170 + 60) % 1600, 830 + i % 3 * 20, 20, 10)).join(''), '#93472c')
    + sq(box(0, 760, 1600, 20) + range(160).map(i => (i * 5 + 2) % 7 < 3 ? box(i * P, 780, P, i % 2 ? 20 : 10) : '').join(''), '#4fc04a') + sq(box(0, 760, 1600, 10), '#a5ec5c');
  return `<defs>${grad('a', [[0, '#1f4fb4'], [.32, '#3f86dc'], [.62, '#7cc6f2'], [.86, '#ffe9bd']])}</defs>${fill('a')}<g shape-rendering="crispEdges">
    ${sq(range(7).map(i => box(1290 + [30, 10, 0, 0, 0, 10, 30][i], 90 + i * 20, 140 - 2 * [30, 10, 0, 0, 0, 10, 30][i], 20)).join(''), '#ffe27a')}${sq(box(1320, 110, 40, 20) + box(1310, 130, 20, 40), '#fff6cf')}
    ${cloud(90, 60, 11, .95)}${cloud(520, 210, 8, .7)}${cloud(960, 60, 9, .75)}${cloud(1390, 250, 10, .9)}${cloud(620, 470, 9, .8)}${cloud(1010, 560, 8, .7)}
    ${ridge(640, 70, 40, 0, '#8fb7ea')}${ridge(700, 60, 30, 2, '#5f8fd6')}${ridge(760, 50, 30, 4, '#3aa58c')}
    ${fall(170, 480, 280)}${island(40, 460, 440, 9)}${tower(210, 460)}${flower(70, 460, '#ff7fb0')}${flower(410, 460, '#fff')}${prop(GEM, 120, 400, 1.5)}
    ${island(1060, 330, 200, 5)}${flower(1090, 330, '#ff7fb0')}${island(1330, 470, 240, 6)}${range(3).map(i => prop(COIN, 1360 + i * 64, 392, 1.4)).join('')}
    ${ground}${chest(300, 760)}${prop(HEART, 330, 610, 1.7)}${flower(110, 760, '#fff')}${flower(200, 760, '#ffd23f')}${flower(480, 760, '#ff7fb0')}
    ${sq(box(1420, 700, 180, 60), '#c96f3b') + sq(box(1500, 640, 100, 60), '#c96f3b') + sq(box(1580, 640, 20, 120), '#93472c') + sq(box(1420, 700, 80, 20) + box(1500, 640, 100, 20), '#4fc04a') + sq(box(1420, 700, 80, 10) + box(1500, 640, 100, 10), '#a5ec5c')}
    ${pixels(BLOB_ROWS, { k: '#1d1838', w: '#fff', ...BLOB_INK }, 9, 1240, 648)}${range(3).map(i => prop(COIN, 1100 + i * 50, 600 - [0, 24, 0][i], 1.1)).join('')}${flower(1130, 760, '#fff')}</g>
    `;
};
// A corner café at dusk: tiled wall, chalkboard, copper machine, and a flat white waiting on the bar
const cafe = () => {
  const tile = range(9).map(r => range(18).map(c => { const x = c * 96 - (r % 2) * 48, y = r * 72, k = (r * 7 + c * 5) % 6; return k < 2 ? `<rect x="${x + 3}" y="${y + 3}" width="90" height="66" rx="5" fill="${k ? '#1d5548' : '#17473d'}"/>` : ''; }).join('')).join('');
  const grout = range(9).map(r => `M0 ${r * 72}H1600${range(18).map(c => `M${c * 96 - (r % 2) * 48} ${r * 72}v72`).join('')}`).join('');
  const lamp = (x, y, s = 1) => `<path d="M${x} 0V${y}" stroke="#0c211c" stroke-width="5"/><circle cx="${x}" cy="${y + 70 * s}" r="${210 * s}" fill="url(#g)" opacity=".55"/><g transform="translate(${x} ${y}) scale(${s})"><path fill="url(#c)" d="M-58 62Q-54 8-14 0V-14H14V0Q54 8 58 62Z"/><path fill="#fff" opacity=".28" d="M-46 54Q-42 16-18 8-30 26-32 54Z"/><path fill="#7a3c18" d="M-58 62H58V69H-58Z"/><ellipse cx="0" cy="72" rx="24" ry="13" fill="#fff0c0"/></g>`;
  const jar = (x, y, c, h = 78) => `<path fill="#dff0ea" opacity=".3" d="M${x} ${y - h}h54q6 0 6 8v${h - 8}h-66v-${h - 8}q0-8 6-8z"/><path fill="${c}" d="M${x - 2} ${y - h * .62}h58V${y - 3}h-58z"/><path fill="#fff" opacity=".35" d="M${x + 2} ${y - h + 8}h6v${h - 16}h-6z"/><path fill="#b9743a" d="M${x - 3} ${y - h - 12}h60v13h-60z"/>`;
  const plant = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${[-64, -40, -15, 12, 36, 62].map((r, i) => `<path transform="rotate(${r})" fill="${i % 2 ? '#4f9d5b' : '#357a4a'}" d="M0 0Q-17-38 0-${74 + i % 3 * 12} 17-38 0 0Z"/>`).join('')}<path fill="#e8d5b5" d="M-26 0H26L20 44H-20Z"/><path fill="#c5ab84" d="M8 0H26L20 44H8Z"/></g>`;
  const chalk = (y, a, b) => `<text x="26" y="${y}" font-size="30">${a}</text><text x="354" y="${y}" font-size="30" text-anchor="end">${b}</text><path d="M${40 + a.length * 14} ${y - 6}H${316}" stroke="#fff6e4" stroke-width="2.5" stroke-dasharray="1 9" opacity=".6"/>`;
  return `<defs>${grad('w', [[0, '#0f342c'], [.7, '#1a4d41']])}${grad('c', [[0, '#f0a86a'], [.5, '#c8713a'], [1, '#8f451d']])}${grad('b', [[0, '#7a4a2c'], [1, '#43230f']])}${grad('s', [[0, '#243a63'], [.55, '#8a5c86'], [1, '#f0a070']])}${grad('m', [[0, '#e8875a'], [1, '#a8482a']])}${glow('g', '#ffd58a')}${glow('l', '#ffe0a0')}</defs>
    ${fill('w')}${tile}<path d="${grout}" stroke="#0c2a23" stroke-width="4" fill="none" opacity=".75"/>
    <path fill="#0c211c" d="M1050 560V230Q1050 90 1300 90T1550 230V560Z"/><path fill="url(#s)" d="M1068 545V236Q1068 108 1300 108T1532 236V545Z"/><path fill="#2a2748" d="M1068 545V400H1120V350H1190V420H1236V320H1300V390H1360V340H1430V410H1480V370H1532V545Z"/><path fill="#ffd98a" d="${range(20).map(i => `M${1080 + (i * 67) % 440} ${428 + (i * 31) % 100}h12v16h-12z`).join('')}"/><path d="M1300 100V545M1060 330H1540" stroke="#0c211c" stroke-width="12"/><path d="M1100 230Q1130 160 1200 140" stroke="#fff" stroke-width="7" opacity=".22" fill="none" stroke-linecap="round"/><path fill="#8a5636" d="M1036 556H1564V578H1036Z"/>${plant(1110, 514, .95)}${plant(1500, 516, .82)}
    <g transform="translate(108 120) scale(.93)"><rect x="-14" y="-14" width="408" height="346" rx="8" fill="#a5683c"/><rect x="-14" y="-14" width="408" height="7" rx="3" fill="#d59a68"/><rect width="380" height="318" rx="3" fill="#1c2422"/><g fill="#fff6e4" font-family="Segoe Print, Bradley Hand, Comic Sans MS, cursive"><text x="190" y="52" font-size="37" text-anchor="middle" fill="#ffd08a">Brewtiful Bar</text><path d="M90 68Q190 80 290 68" stroke="#ffd08a" stroke-width="3" fill="none"/>${chalk(116, 'espresso', '1')}${chalk(162, 'flat white', '4')}${chalk(208, 'cappuccino', '7')}${chalk(254, 'the lot', '12')}<text x="190" y="300" font-size="23" text-anchor="middle" fill="#a9e3cd">lowest bill wins</text></g></g>
    <path fill="#8a5636" d="M500 562H1010V580H500ZM60 562H470V580H60Z"/><path fill="#000" opacity=".25" d="M500 580H1010V590H500ZM60 580H470V590H60Z"/>${jar(88, 562, '#5a2f17')}${jar(164, 562, '#8a5230', 66)}${jar(240, 562, '#e9d2a8')}${plant(394, 520, .9)}${jar(520, 562, '#5a2f17')}${jar(600, 562, '#c98a4a', 64)}${jar(860, 562, '#e9d2a8', 66)}${jar(934, 562, '#5a2f17')}
    ${lamp(560, 96, .95)}${lamp(1010, 120, .95)}${lamp(24, 60, .8)}${lamp(1580, 70, .8)}
    <path fill="url(#b)" d="M0 716H1600V900H0Z"/><path fill="#f1e4cd" d="M0 688H1600V722H0Z"/><path fill="#cdb48f" d="M0 716H1600V726H0Z"/><path d="M60 700Q200 694 300 706T620 698M820 706Q1000 694 1150 704T1500 698" stroke="#c9b08a" stroke-width="3" fill="none" opacity=".7"/><path fill="#000" opacity=".22" d="M0 726H1600V742H0Z"/><path d="M0 768Q300 758 640 770T1240 764 1600 770M0 806Q420 818 860 804T1600 810M0 850Q360 840 820 854T1600 846M200 786Q420 780 560 788M980 830Q1180 822 1400 832" stroke="#2e1608" stroke-width="3" fill="none" opacity=".4"/><path d="M0 746H1600" stroke="#b9794a" stroke-width="3" opacity=".5"/>
    <ellipse cx="280" cy="700" rx="205" ry="8" fill="#000" opacity=".18"/><g transform="translate(92 500)"><path fill="#33433f" d="M0 184H110V198H0ZM12 80H98V184H12Z"/><path fill="#22302c" d="M72 80H98V184H72Z"/><path fill="#d8ece4" opacity=".4" d="M4 0H106L84 80H26Z"/><path fill="#6b3a1d" d="M12 26H98L84 78H26Z"/><path fill="#4a2510" d="M70 26H98L84 78H64Z"/><path fill="#1c2824" d="M0-14H110V2H0Z"/><path fill="#c8713a" d="M34 104H76V116H34Z"/><path fill="#1c2824" d="M40 130H70V152H40Z"/></g>
    <g transform="translate(236 566)"><path fill="#cfe9df" opacity=".28" d="M0 132V40Q0 0 60 0H230V132Z"/><path d="M0 132V40Q0 0 60 0H230V132" stroke="#f0d9ae" stroke-width="5" fill="none"/><path fill="#f0d9ae" d="M-4 126H236V136H-4ZM4 74H230V79H4Z"/><g transform="translate(22 86)">${CROISSANT}</g><g transform="translate(76 86)">${CROISSANT}</g><g transform="translate(130 86)">${CROISSANT}</g><g transform="translate(60 33)">${DONUT}</g><g transform="translate(112 33)">${DONUT}</g><g transform="translate(164 33)">${DONUT}</g><path fill="#fff" opacity=".28" d="M16 42Q18 14 54 12L30 70H16Z"/></g>
    <ellipse cx="1310" cy="704" rx="230" ry="9" fill="#000" opacity=".22"/><g transform="translate(1110 480)"><path fill="#2a2320" d="M20 208H380V222H20ZM40 196H360V210H40Z"/><path fill="url(#m)" d="M10 60Q10 36 34 36H366Q390 36 390 60V110H10Z"/><path fill="#fff" opacity=".3" d="M24 52Q26 46 40 46H350V54H24Z"/><path fill="#7c3118" d="M10 100H390V112H10Z"/><path fill="#c0502f" d="M30 112H370V196H30Z"/><path fill="#8d3820" d="M296 112H370V196H296Z"/><path fill="#3a2019" d="M52 118H286V196H52Z"/><path fill="#d6dde2" d="M0 24H400V38H0Z"/><path fill="#8d99a5" d="M0 33H400V38H0Z"/>
      ${[90, 210].map(x => `<path fill="#d6dde2" d="M${x - 24} 110H${x + 24}V130H${x - 24}Z"/><path fill="#8d99a5" d="M${x + 6} 110H${x + 24}V130H${x + 6}Z"/><path fill="#2a1712" d="M${x - 66} 128H${x - 20}V139H${x - 66}Z"/><path d="M${x - 6} 131V152M${x + 6} 131V152" stroke="#a8683a" stroke-width="3.5"/><path fill="#fffaf0" d="M${x - 19} 156H${x + 19}Q${x + 18} 192 ${x + 7} 192H${x - 7}Q${x - 18} 192 ${x - 19} 156Z"/><path fill="#dccbb0" d="M${x + 8} 156H${x + 19}Q${x + 18} 192 ${x + 7} 192H${x + 1}Q${x + 11} 180 ${x + 8} 156Z"/>`).join('')}
      <circle cx="335" cy="78" r="21" fill="#fffaf0"/><circle cx="335" cy="78" r="21" fill="none" stroke="#d6dde2" stroke-width="5"/><path d="M335 78 346 66" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/><g fill="#ffd98a"><circle cx="50" cy="76" r="7"/><circle cx="76" cy="76" r="7"/><circle cx="102" cy="76" r="7"/></g><path d="M344 112Q366 150 340 188" stroke="#d6dde2" stroke-width="6" fill="none" stroke-linecap="round"/>${[40, 96, 152, 208, 264, 318].map(x => `<path fill="#fffaf0" d="M${x} 0h44l-6 25h-32z"/><path fill="#dccbb0" d="M${x + 30} 0h14l-6 25h-12z"/>`).join('')}</g>
    `;
};
// Every theme's figure
const neon = (d, c) => [[13, .13], [8, .25], [3.6, 1]].map(([w, o]) => `<path d="${d}" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`).join('') + `<path d="${d}" stroke="#fff" stroke-width="1.2" opacity=".85"/>`;
const HAT = 'M-21-90H21V-85H-21ZM-14-114H14V-88H-14Z';
const spring = (x, y) => pixels(['kkkkkkkkkk', 'krrrrrrrsk', 'kkkkkkkkkk', '..kwwwwk..', '.kwk..kwk.', '..kwwwwk..', '.kwk..kwk.', 'kkkkkkkkkk', 'kggggggghk', 'kkkkkkkkkk'], { k: '#241538', r: '#ff5b77', s: '#b9264b', w: '#e9eefb', g: '#5a7fd6', h: '#3a56a0' }, 7, x, y - 70);
const cup = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="33" rx="52" ry="10" fill="#cdb48f"/><ellipse cx="0" cy="30" rx="52" ry="10" fill="#fffaf0"/><ellipse cx="0" cy="29" rx="32" ry="5" fill="#dccbb0"/><path d="M34-12Q58-16 55 3 50 18 27 17" fill="none" stroke="#fffaf0" stroke-width="7"/><path fill="#fffaf0" d="M-38-20H38Q38 28 12 30H-12Q-38 28-38-20Z"/><path fill="#dccbb0" d="M18-20H38Q38 28 12 30H4Q22 18 18-20Z"/><ellipse cx="0" cy="-20" rx="38" ry="12.5" fill="#fffdf7"/><ellipse cx="0" cy="-19" rx="33" ry="9.5" fill="#9c5d30"/><path fill="#fff1d8" d="M0-12Q-25-17-20-22-13-27 0-22.5 13-27 20-22 25-17 0-12Z"/><path fill="#9c5d30" d="M0-15Q-13-18-10-20.5-6-22 0-19.5 6-22 10-20.5 13-18 0-15Z"/></g>`;
const FIGURES = {
  space: figure(ASTRONAUT, 30, .25),
  sea: figure(CLAM, 48, .22),
  footy: figure(`<g transform="translate(0 -23) rotate(55) scale(1.75) translate(-20 -20)">${RED_BALL}</g><g transform="translate(-52 -130) scale(.96)">${CROW}</g>`, 38),
  gridiron: figure(`<g transform="translate(-54 -93) scale(2.6)">${HELMET}</g>`, 44, .32),
  matilda: `<ellipse cx="800" cy="872" rx="58" ry="9" fill="#000" opacity=".28"/><path fill="#8a6246" d="M764 812H836L842 868Q800 880 758 868Z"/><path fill="#000" opacity=".16" d="M814 812H836L842 868Q832 872 818 873Z"/><ellipse cx="800" cy="812" rx="36" ry="9" fill="#d9b48c"/><ellipse cx="800" cy="812" rx="22" ry="5" fill="none" stroke="#a87c56" stroke-width="2"/><path d="M778 830V856M792 836V864" stroke="#6b4630" stroke-width="3" stroke-linecap="round"/>
    <g transform="translate(753 730) scale(.92)">${KOOKABURRA}</g>`,
  quilt: figure(`<g transform="translate(-50 -89) scale(2.5)">${PINCUSHION}</g>`, 44),
  code: figure(`<g transform="translate(52 -95) scale(-2.6 2.6)">${DUCK}</g>`, 44, .4),
  pixel: `${spring(765, 866)}<g>${pixels(CAT, CAT_INK, 5, 760, 711)}${pixels(['...kkkk.', '.kkttttt', 'ktttttk.', 'kttkkk..', '.kk.....'], CAT_INK, 5, 735, 761)}</g>`,
  coffee: `<g stroke="#fff" fill="none" stroke-width="7" stroke-linecap="round" opacity=".32"><path d="M786 736Q774 720 786 706T784 678"/><path d="M812 736Q800 718 812 702T810 670"/></g><ellipse cx="800" cy="857" rx="56" ry="8" fill="#000" opacity=".3"/>${cup(797, 814, 1.02)}`,
  // A gramophone
  refined: figure(`<g transform="translate(-1 0) scale(.94)"><path d="M10-86Q46-88 42-56 40-42 24-36" fill="none" stroke="#a97a30" stroke-width="10" stroke-linecap="round"/><path d="M10-89Q43-90 40-58" fill="none" stroke="#f3d28c" stroke-width="3" stroke-linecap="round"/>
    <path fill="#e8b95c" d="${spin8(-12, -86, 34)}"/><g stroke="#b98634" stroke-width="2" stroke-linecap="round">${range(8).map(i => { const a = (i + .5) * Math.PI / 4; return `<path d="M${(-12 + Math.cos(a) * 13).toFixed(1)} ${(-86 + Math.sin(a) * 13).toFixed(1)}L${(-12 + Math.cos(a) * 33).toFixed(1)} ${(-86 + Math.sin(a) * 33).toFixed(1)}"/>`; }).join('')}</g><circle cx="-12" cy="-86" r="13" fill="#8f6424"/><circle cx="-10" cy="-85" r="7.5" fill="#4b3110"/>
    <ellipse cx="0" cy="-33" rx="35" ry="6" fill="#10131c"/><ellipse cx="0" cy="-34" rx="33" ry="5" fill="#2c3140"/><ellipse cx="0" cy="-34" rx="10" ry="1.8" fill="#e8b95c"/><path d="M39-17H49V-8" stroke="#e8b95c" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path fill="#8a5232" d="M-38-31H38V-6H-38Z"/><path fill="#6b3c22" d="M20-31H38V-6H20Z"/><path fill="#5a311b" d="M-43-7H43V0H-43Z"/><path fill="#a8683f" d="M-41-33H41V-28H-41Z"/><path d="M-30-22H30V-12H-30ZM0-22 6-17 0-12-6-17Z" fill="none" stroke="#e8b95c" stroke-width="1.8"/></g>`, 43, .35),
  // A cheeky cartoon bomb
  hybrid: figure(`<path d="M15-80Q22-104 38-98" stroke="#f2d9a8" stroke-width="5" fill="none" stroke-linecap="round"/><path fill="#ff8a2a" d="${burst(41, -99, 17, 8)}"/><path fill="#ffe14d" d="${burst(41, -99, 10, 5)}"/>
    <circle cy="-40" r="40" fill="#6a4df0"/><path fill="#4b31c4" d="M27-69.5A40 40 0 1 1-37-24Q-8-6 18-26 36-42 27-69.5Z"/><path fill="#8f9bd8" d="M3-83 22-76 18-65-1-72Z"/><path d="M-28-52Q-24-64-13-69" stroke="#cfc4ff" stroke-width="6" stroke-linecap="round" fill="none"/>
    <circle cx="-11" cy="-44" r="8.5" fill="#fff"/><circle cx="12" cy="-44" r="8.5" fill="#fff"/><circle cx="-8.5" cy="-43" r="4" fill="#15183c"/><circle cx="14.5" cy="-43" r="4" fill="#15183c"/><path d="M-21-57-6-53M22-57 7-53" stroke="#15183c" stroke-width="4" stroke-linecap="round"/><path fill="#15183c" d="M-13-29Q1-24 16-30 14-14 1-14-11-15-13-29Z"/><path fill="#ff6b81" d="M-6-18.5Q1-24 9-19 5-14.5 1-14.5-3-14.5-6-18.5Z"/>`, 36, .45),
  // A neon flamingo
  contemporary: figure(`<g fill="none" stroke-linecap="round" stroke-linejoin="round">${neon('M-30-2A30 5 0 1 0 30-2 30 5 0 1 0-30-2Z', '#29c4ff')}${neon('M-5-37V-5M5-39 17-25-2-17', '#ff9a5f')}${neon('M-42-46Q-24-72 6-68 24-60 16-46 2-32-18-36-32-40-42-46ZM-22-50Q-8-58 4-48', '#ff5fc8')}${neon('M16-54Q36-66 24-82 10-98 19-110 30-122 39-108', '#ff5fc8')}${neon('M39-108Q49-105 46-94 42-99 37-100', '#ffd45e')}</g><circle cx="29" cy="-107" r="2.2" fill="#fff"/>`, 0, 0),
  // A toadstool cottage
  forest: figure(`<path fill="#f3e4c3" d="M-25-60Q-27-14-35 0H35Q27-14 25-60Z"/><path fill="#d3bd92" d="M10-60H25Q27-14 35 0H18Q16-30 10-60Z"/><path fill="#b98f6a" d="M-46-55Q0-70 46-55 28-42 0-42-28-42-46-55Z"/><path fill="#e0452f" d="M-54-56Q-50-113 0-114 50-113 54-56 28-50 0-50-28-50-54-56Z"/><path fill="#000" opacity=".14" d="M24-108Q51-96 54-56 40-52 22-51 38-78 24-108Z"/>
    <g fill="#fff6e6"><ellipse cx="-8" cy="-94" rx="11" ry="8"/><ellipse cx="-33" cy="-74" rx="8" ry="9"/><ellipse cx="22" cy="-76" rx="10" ry="9"/><ellipse cx="43" cy="-64" rx="5" ry="6"/><ellipse cx="-7" cy="-62" rx="8" ry="5"/><ellipse cx="24" cy="-101" rx="5" ry="3.5"/></g>
    <path fill="#5c3a20" d="M-19 0V-20Q-19-33-8-33T3-20V0Z"/><path fill="#8d5c34" d="M-16 0V-20Q-16-30-8-30T0-20V0Z"/><path d="M-10.5 0V-29.5M-5.5 0V-29.5" stroke="#6b4425" stroke-width="1.5"/><circle cx="-3" cy="-13" r="1.8" fill="#ffd45e"/><circle cx="16" cy="-24" r="8.5" fill="#5c3a20"/><circle cx="16" cy="-24" r="6.2" fill="#ffd76a"/><path d="M16-30V-18M10-24H22" stroke="#5c3a20" stroke-width="1.8"/>
    <path fill="#6aa544" d="M-46 2Q-46-12-38-16-38-8-34-4-32-14-26-16-28-6-24 2ZM22 2Q24-10 31-14 30-6 34-4 38-12 45-13 42-4 46 2Z"/>`, 48, .35),
  // A knight on guard
  castle: figure(`${both('<path fill="#99a2b8" d="M2-30H17V-6H2Z"/><path fill="#5d6680" d="M2 1V-9H13Q21-8 21 1Z"/>')}<path d="M-17-60-30-42M17-60 35-44" stroke="#aeb6ca" stroke-width="12" stroke-linecap="round"/>
    <path fill="#eef2fa" d="M32-52V-104L36-112 40-104V-52Z"/><path fill="#b9c2d6" d="M36-52V-112L40-104V-52Z"/><path d="M36-46V-32" stroke="#6b4425" stroke-width="5" stroke-linecap="round"/><path d="M26-50H46" stroke="#ecc061" stroke-width="5" stroke-linecap="round"/><circle cx="36" cy="-42" r="6.5" fill="#7a849e"/>
    <path fill="#3f74de" d="M-20-60Q-20-70-8-70H8Q20-70 20-60L23-20H-23Z"/><path fill="#2a55b4" d="M9-70Q20-70 20-60L23-20H8Q14-44 9-70Z"/><path d="M-21.5-36H21.5" stroke="#6b4425" stroke-width="5"/><path fill="#ecc061" d="M-4-40H5V-32H-4Z"/>
    <path fill="#e23b45" d="M-2-112Q-4-134 16-133 32-130 33-112 26-122 14-119 6-117 6-110Z"/><path fill="#d5dceb" d="M-23-74V-92Q-22-117 0-117T23-92V-74Q0-62-23-74Z"/><path fill="#a4adc3" d="M8-116Q23-112 23-92V-74Q16-70 8-68.5 14-92 8-116Z"/><path fill="#1b1d2b" d="M-17-95H18V-87H-17Z"/><path d="M0-117V-68" stroke="#ecc061" stroke-width="4"/><g fill="#1b1d2b"><circle cx="-12" cy="-79" r="1.7"/><circle cx="-7" cy="-79" r="1.7"/><circle cx="8" cy="-79" r="1.7"/><circle cx="13" cy="-79" r="1.7"/></g>
    <g transform="translate(-31 -40)"><path fill="#ecc061" d="M-18-21H18V2Q17 21 0 29-17 21-18 2Z"/><path fill="#c92f3a" d="M-14-17H14V2Q13 17 0 24-13 17-14 2Z"/><path fill="#ecc061" d="M-9 6-11-8-4.5-2 0-11 4.5-2 11-8 9 6Z"/></g>`, 40, .5),
  // A penguin dressed for the weather
  snow: figure(`${both('<path fill="#f08a24" d="M4 1Q4-8 14-8T25 1Z"/><path fill="#17305c" d="M28-62Q50-46 45-22 36-24 29-36Z"/>')}<path fill="#1d3d73" d="M-34-38Q-36-100 0-100T34-38Q33-3 0-3T-34-38Z"/><path fill="#fff" d="M-23-34Q-24-52-20-60-26-82-10-82-3-82 0-76 3-82 10-82 26-82 20-60 24-52 23-34 21-8 0-8T-23-34Z"/><path fill="#c9dbee" d="M20-60Q24-52 23-34 21-8 0-8 16-20 14-60Z"/>
    <circle cx="-9" cy="-73" r="3.4" fill="#14213d"/><circle cx="9" cy="-73" r="3.4" fill="#14213d"/><circle cx="-8" cy="-74.2" r="1.1" fill="#fff"/><circle cx="10" cy="-74.2" r="1.1" fill="#fff"/><path fill="#f08a24" d="M-7-68Q0-72 7-68L0-60Z"/>
    <path fill="#d2283a" d="M-31-58Q0-46 31-58L32-48Q0-35-32-48Z"/><path fill="#a81a2b" d="M10-48 22-51 25-24 13-22Z"/><path d="M13.5-28 24.5-30" stroke="#fff" stroke-width="3"/>
    <path fill="#d2283a" d="M-25-88Q-22-114 0-114T25-88Z"/><path d="M-9-111-12-90M9-111 12-90M0-113V-90" stroke="#a81a2b" stroke-width="2.5"/><path d="M-24-87Q0-94 24-87" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M-20-84Q0-90 24-84" stroke="#b9cde4" stroke-width="2" stroke-linecap="round" fill="none"/><circle cy="-116" r="8" fill="#fff"/><path fill="#b9cde4" d="M5-122A8 8 0 0 1-4-109Q6-112 5-122Z"/>`, 38, .22),
  // A snowman with fairy lights
  christmas: figure(`<path d="M-24-44-44-62M-37-56-46-55M-37-56-38-66M24-44 44-62M37-56 46-55M37-56 38-66" stroke="#6b4425" stroke-width="4" stroke-linecap="round"/><path fill="#fff" d="M-32-28A32 30 0 0 1 32-28Q32 0 14 0H-14Q-32 0-32-28Z"/><path fill="#c4d6ee" d="M20-51Q32-43 32-28 32 0 14 0H-6Q30-12 20-51Z"/><circle cy="-70" r="22" fill="#fff"/><path fill="#c4d6ee" d="M12-88.5A22 22 0 0 1-4-48.5Q22-58 12-88.5Z"/>
    <path d="M-30-37Q-8-16 31-30M-27-14Q0 2 29-12" stroke="#1f5a3c" stroke-width="2.5" fill="none"/>${[['#ffd23f', -22, -28], ['#e23b45', -7, -23], ['#39b7ff', 9, -23], ['#ffd23f', 23, -26], ['#39b7ff', -16, -7], ['#ffd23f', 0, -4], ['#e23b45', 17, -7]].map(([c, x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${c}" opacity=".3"/><circle cx="${x}" cy="${y}" r="3.2" fill="${c}"/>`).join('')}
    <path fill="#2f9a57" d="M-20-57Q0-46 20-57L22-49Q0-37-22-49Z"/><path fill="#217542" d="M-17-50-6-46-9-27-20-30Z"/><circle cx="-8" cy="-75" r="2.8" fill="#1b2136"/><circle cx="8" cy="-75" r="2.8" fill="#1b2136"/><path fill="#ff8a2a" d="M-2-70.5 18-65-1-64Z"/><path d="M-9-62Q-5-57 1-57.5" stroke="#1b2136" stroke-width="2" stroke-linecap="round" fill="none"/>
    <path fill="#262b45" stroke="#262b45" stroke-width="3" stroke-linejoin="round" d="${HAT}"/><path fill="#c9252d" d="M-15.5-98H15.5V-91H-15.5Z"/><path d="M-9-110V-101" stroke="#59628a" stroke-width="3" stroke-linecap="round"/><path fill="#3f9a55" d="M4-95Q8-103 15-101 13-95 5-94ZM3-94Q-3-101-9-98-6-92 3-92Z"/><circle cx="4" cy="-94" r="2.6" fill="#ff5a5f"/>`, 38, .25),
};
const SCENES = {
  pixel: platform, coffee: cafe, matilda: bush, quilt: quilting, code: coding,
  footy: ground,
  gridiron,
  space: () => {
    const crater = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .32}" fill="#4c6483"/><ellipse cx="${x}" cy="${y + r * .07}" rx="${r * .84}" ry="${r * .23}" fill="#6d86a5"/>`;
    return `<defs>${grad('a', [[0, '#020b1c'], [.5, '#052244'], [1, '#0a3a66']])}${grad('p', [[0, '#ffc27a'], [1, '#c4503f']])}${grad('m', [[0, '#9db2cc'], [1, '#48607f']])}${glow('g', '#0f5fae')}${glow('h', '#0b7fb0')}</defs>${fill('a')}
      <circle cx="560" cy="300" r="430" fill="url(#g)" opacity=".5"/><circle cx="1120" cy="560" r="460" fill="url(#h)" opacity=".38"/><circle cx="180" cy="640" r="340" fill="url(#h)" opacity=".3"/>
      ${range(150).filter(i => i % 6).map(i => `<circle cx="${spot(i, 5, 1600)}" cy="${spot(i, 9, 760)}" r="${.9 + i % 4 * .6}" fill="${i % 7 ? '#fff' : '#ffe08a'}" opacity="${.45 + i % 3 * .25}"/>`).join('')}
      <g transform="translate(985 82) scale(.72) translate(-985 -92)"><circle cx="985" cy="92" r="62" fill="url(#p)"/><path d="M930 72Q985 92 1040 66M925 104Q985 126 1045 100" stroke="#a83f35" stroke-width="7" opacity=".5" fill="none"/><path d="M933 118Q868 158 884 166 930 176 1010 130 1098 80 1086 58 1070 50 1034 66" fill="none" stroke="#c4dcf5" stroke-width="10" stroke-linecap="round" opacity=".85"/></g>
      <circle cx="1390" cy="250" r="105" fill="#2f8fd8"/><path fill="#5fc487" d="M1330 180q40-24 60 4 6 30-26 34 4 34-24 26-34-20-10-64M1410 260q46-20 70 6-2 44-34 70-34-6-24-36-26-16-12-40"/><circle cx="1390" cy="250" r="105" fill="none" stroke="#bfe6ff" stroke-width="5" opacity=".4"/>
      <g transform="translate(330 330) rotate(38) scale(5.2) translate(-20 -20)">${ROCKET}</g><path d="M175 520Q90 640 40 790" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity=".12" fill="none"/><g transform="translate(596 96) rotate(35) scale(1.5) translate(-20 -20)">${ROCKET}</g>
      <path fill="#2c4668" d="M0 760Q220 690 460 745T900 735 1300 720 1600 760V900H0Z"/><path fill="url(#m)" d="M0 830Q400 760 800 790T1600 815V900H0Z"/>${[[130, 860, 60], [420, 838, 44], [660, 872, 34], [935, 850, 30], [1010, 884, 36], [1180, 850, 58], [1460, 870, 48]].map(c => crater(...c)).join('')}
      `;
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
      
      `;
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
      <path fill="#12281a" d="M0 800Q400 740 800 810T1600 780V900H0Z"/>${leaves(120, 19, 800, 110, '#2c5f2c', 30)}${leaves(60, 23, 830, 80, '#6aa544', 20)}`;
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
    <path fill="#f6fbff" d="M0 690Q300 620 700 700T1600 660V900H0Z"/><path fill="#fff" d="M0 800Q500 730 900 800T1600 780V900H0Z"/>`,
  christmas: () => {
    const lights = range(33).map(i => { const x = i * 50, y = 868 + Math.sin(i * 1.1) * 10; return `<circle cx="${x}" cy="${y}" r="22" fill="url(#g)" opacity=".75"/><circle cx="${x}" cy="${y}" r="4.5" fill="#ffe7a8"/>`; }).join('');
    return `<defs>${grad('a', [[0, '#0b1738'], [.55, '#17305e'], [1, '#0c1a38']])}${glow('g', '#ffbe55')}</defs>${fill('a')}
      ${range(70).map(i => `<circle cx="${spot(i, 5, 1600)}" cy="${spot(i, 9, 420)}" r="${.8 + i % 3 * .6}" fill="#fff" opacity="${.4 + i % 3 * .2}"/>`).join('')}
      <path fill="#1d3a69" d="M0 560 240 420 480 530 760 400 1040 520 1300 410 1600 540V900H0Z"/>
      ${[[250, 690, 1.1], [660, 660, .62], [960, 664, .66], [1330, 690, 1.15]].map(([x, y, s]) => `<circle cx="${x}" cy="${y - 40}" r="${130 * s}" fill="url(#g)" opacity=".35"/>${cabin(x, y, s, '#3a2a35', '#dbe9f8', '#ffcb6b')}`).join('')}
      ${[60, 420, 520, 1110, 1200, 1530].map((x, i) => pine(x, 730, 230 + i % 3 * 50, '#17443d', '#c9dcf0')).join('')}${pine(800, 660, 130, '#17443d', '#c9dcf0')}
      <path fill="#cfe0f3" d="M0 700Q400 640 800 690T1600 680V900H0Z" opacity=".9"/><path fill="#9db9dc" d="M0 770Q500 710 900 770T1600 740V900H0Z" opacity=".6"/>
      ${range(110).map(i => { const x = spot(i, 37, 1600); return `<path stroke="${i % 2 ? '#1f5a3c' : '#2f7a4c'}" stroke-width="6" stroke-linecap="round" d="M${x} ${880 + i % 4 * 6}l${i % 2 ? 26 : -26} ${-26 - i % 5 * 5}"/>`; }).join('')}
      ${range(26).map(i => `<circle cx="${spot(i, 41, 1600)}" cy="${862 + i % 4 * 9}" r="6" fill="#c3262f"/>`).join('')}${lights}`;
  },
};
// Drawn over the scene's dimming, so it keeps its full colour, and only on the game table
export const figureArt = id => `<svg viewBox="700 660 200 240" width="200" height="240">${FIGURES[id]}</svg>`;
export const scene = id => `<svg viewBox="0 0 1600 900" width="1600" height="900" preserveAspectRatio="xMidYMid slice">${SCENES[id]()}</svg>`;
const glint = (n, place, r, fill, gap) => range(n).map(i => dot('firefly', ...place(i), r, `background:${fill}`, i * gap)).join('');
const BITS = {
  snow: () => snowfall(40), christmas: () => snowfall(34), sea: () => bubbles(34),
  matilda: () => glint(14, i => [1240 + spot(i, 29, 130), 600 + spot(i, 31, 180)], 2.5, '#ffc25a', .6),
  space: () => glint(25, i => [spot(i * 6, 5, 1600), spot(i * 6, 9, 760)], 2, '#fff', 2.2),
  pixel: () => glint(16, i => [[1380, 1445, 1510, 1115, 1165, 1215, 150, 365][i % 8] + spot(i, 13, 44), [400, 400, 400, 610, 590, 610, 410, 620][i % 8] + spot(i, 19, 40)], 3.4, '#fffbe0', .5),
  code: () => glint(24, i => [spot(i, 17, 1600), 40 + spot(i, 23, 660)], 2.4, '#46e58b', .5),
  forest: () => glint(26, i => [spot(i, 29, 1600), 150 + spot(i, 31, 650)], 3, '#f1ffab', .7),
};
export const bits = id => BITS[id]?.() || '';
