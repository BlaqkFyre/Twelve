// Each theme's little figure comes to life for a second or two: on a tap, on a cleared column, on a win.
// Nothing here runs while it's still, and every piece tidies itself away, so a resting table costs nothing. The one exception
// is the scarf on Pixcellent's cats, which flutters in css/styles.css: a small flip-book, redrawn about six times a second.
import { FIGURES } from './themes.js';

const range = n => Array.from({ length: n }, (_, i) => i);
const rnd = (a, b) => a + Math.random() * (b - a);
const svg = (art, box = 40) => `<svg viewBox="0 0 ${box} ${box}">${art}</svg>`;

/* ---------- Little things that fly off ---------- */
const NOTE = c => svg(`<path d="M14 31V9L31 5V26" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="10" cy="31" rx="6" ry="4.6" fill="${c}"/><ellipse cx="27" cy="27" rx="6" ry="4.6" fill="${c}"/>`);
const STAR = c => svg(`<path fill="${c}" d="M20 2 25 15 38 20 25 25 20 38 15 25 2 20 15 15Z"/>`);
const HEART = c => svg(`<path fill="${c}" d="M20 36Q1 23 3 12 6 3 14 4 19 6 20 12 21 6 26 4 34 3 37 12 39 23 20 36Z"/>`);
const DOT = c => svg(`<circle cx="20" cy="20" r="13" fill="${c}"/>`);
const BIT = c => svg(`<rect x="11" y="5" width="18" height="30" rx="3" fill="${c}"/>`);
const PIXEL = c => svg(`<path fill="${c}" d="M14 4H26V14H36V26H26V36H14V26H4V14H14Z"/>`);
const BUBBLE = svg('<circle cx="20" cy="20" r="15" fill="#fff" fill-opacity=".18" stroke="#e4fbff" stroke-width="3"/><path d="M11 17Q13 11 19 10" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/>');
const FLAKE = svg('<path d="M20 4V36M6 12 34 28M6 28 34 12M15 6 20 11 25 6M15 34 20 29 25 34" stroke="#4d9be0" stroke-width="3.6" fill="none" stroke-linecap="round"/>');
const LEAF = c => svg(`<path fill="${c}" d="M5 34Q3 10 34 5 34 34 9 31Z"/><path d="M6 34 26 13" stroke="#000" stroke-opacity=".25" stroke-width="2.4"/>`);
const PUFF = c => svg(`<path fill="${c}" d="M9 31Q0 27 4 19 6 13 12 14 14 5 23 7 31 9 30 16 39 18 36 26 33 33 26 31 18 37 9 31Z"/>`);
const BALL = svg('<path fill="#9a4f26" stroke="#54270f" stroke-width="1.6" d="M2 20Q10 8 20 8T38 20Q30 32 20 32T2 20Z"/><path d="M9 13Q12 20 9 27M31 13Q28 20 31 27M14 18H26M17 15V21M20 15V21M23 15V21" stroke="#fff" stroke-width="2.2" fill="none"/>');
const BUTTON = c => svg(`<circle cx="20" cy="20" r="15" fill="${c}"/><circle cx="20" cy="20" r="11" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><g fill="#000" opacity=".45"><circle cx="16" cy="16" r="2.4"/><circle cx="24" cy="16" r="2.4"/><circle cx="16" cy="24" r="2.4"/><circle cx="24" cy="24" r="2.4"/></g>`);
const SAY = (text, c, ink) => `<b style="background:${c};color:${ink}">${text}</b>`;

/* ---------- Moves ---------- */
const SOFT = 'cubic-bezier(.3,0,.3,1)', POP = 'cubic-bezier(.2,1.6,.4,1)';
// [part, where it turns from, frames, milliseconds, extras]
const hop = (h, ms = 620, times = 1) => ['all', '50% 100%', ['none', 'scale(1.09,.88)', `translateY(${-h}px) scale(.95,1.07)`, 'scale(1.08,.9)', 'none'], ms, { times }];
const squash = (ms = 520) => ['all', '50% 100%', ['none', 'scale(1.22,.68)', 'scale(.88,1.16)', 'scale(1.07,.94)', 'none'], ms];
const sway = (deg, ms = 520, times = 2) => ['all', '50% 100%', ['none', `rotate(${-deg}deg)`, 'none', `rotate(${deg}deg)`, 'none'], ms, { times }];

// say: what it does, in words. up: bits float up; out: bits burst out; rain: what falls when you win.
export const MOVES = {
  refined: { say: ['Horn pulses, crank turns, notes drift out', 'Dances on the spot in a shower of notes'],
    tap: [['horn', '60% 60%', ['none', 'scale(1.13)', 'none'], 320, { times: 3 }], ['crank', '0% 0%', ['none', 'rotate(360deg)'], 960, { ease: 'linear' }]],
    cheer: [sway(7, 560), ['horn', '60% 60%', ['none', 'scale(1.18)', 'none'], 280, { times: 4 }], ['crank', '0% 0%', ['none', 'rotate(720deg)'], 1120, { ease: 'linear' }]],
    up: [NOTE('#ffd98a'), NOTE('#fff4dc')], rain: [NOTE('#e8b95c'), STAR('#ffe9b8')] },
  hybrid: { say: ['Shakes, swells and fizzes at the fuse', 'Goes off in a puff of confetti, then pops back'],
    tap: [['spark', '50% 50%', ['none', 'scale(1.7) rotate(40deg)', 'scale(.8)', 'scale(1.5) rotate(-30deg)', 'none'], 700], ['all', '50% 100%', ['none', 'rotate(-5deg)', 'rotate(5deg)', 'rotate(-5deg) scale(1.06)', 'rotate(5deg) scale(1.1)', 'none'], 700]],
    cheer: [['all', '50% 70%', ['none', 'scale(1.14)', 'scale(1.32)', 'scale(0)', 'scale(0)', 'scale(1.12)', 'none'], 1300], ['spark', '50% 50%', ['none', 'scale(2.2) rotate(90deg)', 'none'], 420]],
    out: [STAR('#ffe14d'), BIT('#35e0e6'), BIT('#ff5c8a'), PUFF('#ff9a3c')], wait: 480, rain: [BIT('#ffe14d'), BIT('#35e0e6'), BIT('#ff5c8a'), BIT('#9d7bff')] },
  contemporary: { say: ['Flickers off and back on, neck dips', 'Bobs slowly to the beat'],
    tap: [['all', '50% 100%', null, 620, { fade: [1, .35, 1, .5, 1, 1] }], ['neck', '20% 100%', ['none', 'rotate(14deg)', 'none'], 620]],
    cheer: [['neck', '20% 100%', ['none', 'rotate(12deg)', 'none', 'rotate(-8deg)', 'none'], 800, { times: 2 }], hop(8, 800, 2)],
    up: [STAR('#ff63b4'), STAR('#5fd9f2')], rain: [DOT('#ff63b4'), DOT('#5fd9f2'), DOT('#ffd56e')] },
  mobile: { say: ['The joey pops up for a look, then ducks back in', 'Bounces along, joey and all, under falling stars'],
    tap: [['joey', '50% 100%', ['none', 'translateY(-15px) rotate(-5deg)', 'translateY(-13px) rotate(5deg)', 'translateY(-15px)', 'none'], 1300], ['tail', '0% 60%', ['none', 'rotate(-9deg)', 'none'], 430, { times: 3 }]],
    cheer: [hop(20, 620, 3), ['joey', '50% 100%', ['none', 'translateY(-15px)', 'none'], 620, { times: 3 }]],
    up: [STAR('#e5b04c'), HEART('#d98a78')], rain: [STAR('#e5b04c'), HEART('#d98a78'), STAR('#7fa3a4')] },
  jazz: { say: ['Plays a few keys, the lamp warms up, notes drift out', 'Sways to a slow tune while the notes fall'],
    tap: [['keys', '50% 0%', ['none', 'translateY(2px)', 'none'], 260, { times: 4 }], ['lamp', '50% 100%', ['none', 'scale(1.1)', 'none'], 520, { times: 2 }]],
    cheer: [sway(3, 900), ['keys', '50% 0%', ['none', 'translateY(2px)', 'none'], 300, { times: 6 }], ['lamp', '50% 100%', ['none', 'scale(1.14)', 'none'], 900, { times: 2 }]],
    up: [NOTE('#e8b87a'), NOTE('#e9dcc4')], rain: [NOTE('#d9a35c'), NOTE('#c98a86'), NOTE('#e9dcc4')] },
  space: { say: ['Waves hello', 'Takes a slow, floaty moon jump'],
    tap: [['arm', '0% 100%', ['none', 'rotate(-24deg)', 'rotate(14deg)', 'rotate(-24deg)', 'rotate(14deg)', 'none'], 1000]],
    cheer: [['all', '50% 60%', ['none', 'scale(1.06,.9)', 'translateY(-46px) rotate(-9deg)', 'translateY(-58px) rotate(5deg)', 'translateY(-22px)', 'scale(1.05,.94)', 'none'], 1700], ['arm', '0% 100%', ['none', 'rotate(-26deg)', 'rotate(12deg)', 'none'], 850, { times: 2 }]],
    out: [STAR('#fff'), STAR('#ffe08a'), STAR('#8fdcff')], rain: [STAR('#fff'), STAR('#ffe08a'), DOT('#8fdcff')] },
  sea: { say: ['Shell opens and the pearl peeks out', 'Pearl leaps up in a rush of bubbles'],
    tap: [['lid', '50% 100%', ['none', 'scale(1.03,.8)', 'scale(1,1.14)', 'none'], 820], ['pearl', '50% 50%', ['none', 'none', 'translateY(-13px) scale(1.15)', 'none'], 820]],
    cheer: [['lid', '50% 100%', ['none', 'scale(1.04,.74)', 'scale(1,1.18)', 'scale(1,1.14)', 'none'], 1300], ['pearl', '50% 50%', ['none', 'none', 'translateY(-82px) rotate(200deg) scale(1.2)', 'translateY(-60px) rotate(300deg) scale(1.2)', 'rotate(360deg)'], 1300], squash(520)],
    up: [BUBBLE], rain: [BUBBLE], rise: true },
  footy: { say: ['Hops and lets out a flap', 'Leaps for the mark while the ball flies up'],
    tap: [['crow', '45% 100%', ['none', 'scale(1.08,.88)', 'translateY(-18px) rotate(-9deg)', 'translateY(-4px) rotate(5deg)', 'none'], 640], ['ball', '50% 50%', ['none', 'rotate(-12deg)', 'rotate(9deg)', 'none'], 640]],
    cheer: [['crow', '45% 100%', ['none', 'scale(1.1,.84)', 'translateY(-48px) rotate(-14deg)', 'translateY(-40px) rotate(8deg)', 'none'], 1050], ['ball', '50% 50%', ['none', 'none', 'translateY(-92px) rotate(400deg)', 'translateY(-70px) rotate(560deg)', 'rotate(720deg)'], 1250, { front: true }]],
    out: [BIT('#d42a3c'), BIT('#ffc83a'), BIT('#24407f')], rain: [BIT('#d42a3c'), BIT('#ffc83a'), BIT('#24407f')] },
  gridiron: { say: ['Nods and settles, ready for the snap', 'Spins, slams down and sends footballs flying'],
    tap: [['all', '40% 100%', ['none', 'rotate(-13deg)', 'rotate(9deg)', 'rotate(-4deg)', 'none'], 640]],
    cheer: [['all', '50% 55%', ['none', 'translateY(-52px) rotate(170deg)', 'translateY(-42px) rotate(360deg)', 'translateY(0) rotate(360deg) scale(1.16,.82)', 'rotate(360deg)'], 1050]],
    out: [BALL, BIT('#fff'), BIT('#ff7a1f')], wait: 620, rain: [BALL, BIT('#fff'), BIT('#ff9340')] },
  matilda: { say: ['Throws its head back and laughs', 'A proper belly laugh, with blossom falling'],
    tap: [['crest', '35% 100%', ['none', 'rotate(-20deg)', 'rotate(-12deg)', 'rotate(-22deg)', 'rotate(-12deg)', 'none'], 900]],
    cheer: [['crest', '35% 100%', ['none', 'rotate(-26deg)', 'rotate(-12deg)', 'none'], 400, { times: 4 }], ['all', '50% 100%', ['none', 'scale(1.05,.94)', 'translateY(-7px)', 'none'], 400, { times: 4 }]],
    up: [SAY('ha', '#fff4dc', '#5b2a1c')], few: 3, out: [HEART('#ff86ac'), LEAF('#5f9c78')], rain: [HEART('#ff86ac'), LEAF('#7db592'), DOT('#ffd27a')] },
  quilt: { say: ['Squishes like a cushion and the pins jiggle', 'Pins spring up as buttons burst out'],
    tap: [squash(), ['pin', '60% 100%', ['none', 'rotate(16deg)', 'rotate(-12deg)', 'rotate(6deg)', 'none'], 620, { step: 70 }]],
    cheer: [squash(760), ['pin', '60% 100%', ['none', 'translateY(5px)', 'translateY(-16px) rotate(12deg)', 'none'], 700, { step: 110 }]],
    out: [BUTTON('#2f9c95'), BUTTON('#e8a93c'), BUTTON('#e0566a')], rain: [BUTTON('#2f9c95'), BUTTON('#e8a93c'), BUTTON('#e0566a'), HEART('#ff8fa0')] },
  code: { say: ['Squeaks: a quick squash and a quack', 'Waddles and bounces as the tests go green'],
    tap: [squash()], cheer: [hop(30, 540, 2), sway(6, 540, 2)],
    up: [SAY('quack', '#fff', '#1a2a22')], few: 1, out: [SAY('✓', '#1f9d55', '#fff'), BIT('#46e58b'), BIT('#ff7ad9')], rain: [BIT('#46e58b'), BIT('#6cb6ff'), BIT('#ff7ad9'), BIT('#ffb454')] },
  pixel: { say: ['Boing! One bounce, and the goggles drop down. The next tap pops them back up', 'One cat springs away and the other lands in its place'],
    tap: [['coil', '50% 100%', ['none', 'scale(1,.62)', 'scale(1,1.2)', 'none'], 560, { ease: 'steps(3)' }], ['all', '50% 100%', ['none', 'translateY(26px)', 'translateY(-46px)', 'translateY(-34px)', 'none'], 700, { ease: 'steps(4)' }],
      ['down', '50% 50%', ['translateY(-21px)', 'translateY(-21px)', 'translateY(-23px)', 'none', 'translateY(4px)', 'none'], 800], ['up', '50% 50%', ['translateY(21px)', 'translateY(21px)', 'translateY(21px)', 'translateY(-7px)', 'none'], 800]],
    swap: true, cheer: [['coil', '50% 100%', ['none', 'scale(1,.6)', 'scale(1,1.24)', 'none'], 480, { times: 3, ease: 'steps(3)' }], ['all', '50% 50%', ['none', 'translateY(28px)', 'translateY(-64px)', 'none'], 480, { times: 3, ease: 'steps(4)' }]],
    out: [PIXEL('#ffd23f'), PIXEL('#7cf0cf'), PIXEL('#ff7fb0')], rain: [PIXEL('#ffd23f'), PIXEL('#7cf0cf'), PIXEL('#ff7fb0'), PIXEL('#fff')] },
  coffee: { say: ['Cup rocks and a heart of steam rises', 'Clinks from side to side in a cloud of hearts'],
    tap: [['all', '50% 100%', ['none', 'rotate(-6deg)', 'rotate(5deg)', 'rotate(-2deg)', 'none'], 700], ['steam', '50% 100%', ['none', 'translateY(-16px) scale(1.1,1.2)', 'none'], 900]],
    cheer: [sway(9, 460, 2), ['steam', '50% 100%', ['none', 'translateY(-22px) scale(1.2,1.3)', 'none'], 920]],
    up: [HEART('#fff1d8'), HEART('#ffcf94')], rain: [HEART('#fff1d8'), HEART('#e59a63'), DOT('#7a4422')] },
  forest: { say: ['Toadstool cap pops up and settles', 'The cottage jumps and fireflies pour out'],
    tap: [['cap', '50% 100%', ['none', 'scale(1.05,.86)', 'translateY(-13px) rotate(-4deg)', 'scale(1.03,.95)', 'none'], 700]],
    cheer: [hop(26, 600, 2), ['cap', '50% 100%', ['none', 'none', 'translateY(-20px) rotate(6deg)', 'none'], 600, { times: 2 }]],
    out: [DOT('#f1ffab'), LEAF('#8fce5a')], rain: [LEAF('#8fce5a'), LEAF('#d8b24a'), DOT('#f1ffab')] },
  castle: { say: ['Raises the sword in salute', 'Leaps with sword high and plume flying'],
    tap: [['sword', '50% 90%', ['none', 'translateY(-24px) rotate(9deg)', 'translateY(-24px) rotate(5deg)', 'none'], 900], ['plume', '20% 100%', ['none', 'rotate(-14deg)', 'rotate(8deg)', 'none'], 900]],
    cheer: [hop(30, 620, 2), ['sword', '50% 90%', ['none', 'translateY(-26px) rotate(-7deg)', 'translateY(-26px) rotate(20deg)', 'none'], 620, { times: 2 }], ['plume', '20% 100%', ['none', 'rotate(-20deg)', 'rotate(12deg)', 'none'], 620, { times: 2 }]],
    out: [STAR('#ffd76a'), BIT('#e23b45'), BIT('#3f74de')], rain: [BIT('#e23b45'), BIT('#ffc861'), BIT('#3f74de')] },
  snow: { say: ['Flaps both wings', 'A happy flapping waddle in a flurry'],
    tap: [['wing', '0% 0%', ['none', 'rotate(-62deg)', 'rotate(-10deg)', 'none'], 340, { times: 2 }], hop(9, 680)],
    cheer: [sway(11, 440, 3), ['wing', '0% 0%', ['none', 'rotate(-70deg)', 'none'], 220, { times: 6 }]],
    out: [FLAKE], rain: [FLAKE, DOT('#fff'), DOT('#9ccdf5')] },
  christmas: { say: ['Tips the top hat', 'Hat flies up and the fairy lights flash'],
    tap: [['hat', '90% 100%', ['none', 'translate(4px,-9px) rotate(24deg)', 'translate(4px,-9px) rotate(20deg)', 'none'], 900], ['lights', '50% 50%', null, 600, { fade: [1, .3, 1, .3, 1] }]],
    cheer: [['hat', '50% 60%', ['none', 'translateY(3px)', 'translateY(-54px) rotate(190deg)', 'translateY(-40px) rotate(300deg)', 'rotate(360deg)'], 1250], squash(700), ['lights', '50% 50%', null, 1200, { fade: [1, .2, 1, .2, 1, .2, 1, .2, 1] }]],
    out: [STAR('#ffd23f'), DOT('#e23b45'), DOT('#3fbf6a')], rain: [DOT('#fff'), STAR('#ffd23f'), DOT('#e23b45'), DOT('#3fbf6a')] },
};

/* ---------- Two cats, one spring ---------- */
// Who is on Pixcellent's spring, and where the goggles are. Kept while the game is open, so a new screen doesn't change it.
export const duo = { cat: 'boops', goggles: 'up' };
const dressDuo = f => { f.dataset.cat = duo.cat; f.dataset.goggles = duo.goggles; };
// One springs up and off to the right while the other drops in from the left, lands with a squash and settles
const AWAY = ['none', 'translateY(20px) scale(1.08,.86)', 'translate(30px,-120px) rotate(14deg)', 'translate(96px,-170px) rotate(50deg)', 'translate(150px,-130px) rotate(95deg)'];
const HERE = ['translate(-150px,-130px) rotate(-60deg)', 'translate(-80px,-175px) rotate(-26deg)', 'translate(-26px,-110px) rotate(-8deg)', 'translateY(26px) scale(1.1,.84)', 'translateY(-26px) scale(.97,1.04)', 'translateY(8px) scale(1.03,.95)', 'none'];
// What their arms and boots do meanwhile: [pose, when it starts, 0 to 1]. Poses are drawn in js/pixelart.js.
// Boops punches the sky with one fist at a time; Sunshine flaps both arms all the way up and down.
export const ACTS = {
  boops: { tap: [['wind', .19], ['punch', .39], ['fall', .62], ['wind', .78]], away: [['wind', 0], ['punch', .25], ['fall', .6]], here: [['fall', 0], ['wind', .46], ['punch', .58], ['wind', .8]],
    hops: [[['wind', .2], ['punch', .48]], [['wind', .2], ['other', .48]]], ohno: [['wind', .1]] },
  sunshine: { tap: [['wind', .19], ['high', .39], ['wide', .49], ['low', .58], ['wide', .68], ['wind', .78]], away: [['wind', 0], ['high', .25], ['low', .42], ['high', .58], ['low', .74]], here: [['high', 0], ['low', .12], ['high', .24], ['low', .36], ['wind', .46], ['high', .58], ['wide', .7], ['wind', .8]],
    hops: [[['wind', .2], ['high', .45], ['low', .72]], [['wind', .2], ['wide', .45], ['high', .72]]], ohno: [['wind', .1]] },
};
const hops = (cat, n) => range(n).flatMap(i => ACTS[cat].hops[i % 2].map(([pose, at]) => [pose, (i + at) / n]));
function act(box, cat, steps, ms, delay = 0) {
  const all = [...(steps[0][1] ? [['rest', 0]] : []), ...steps, ['rest', 1]];
  box.querySelectorAll(`.${cat} .pose`).forEach(el => {
    if (all.some(([pose]) => pose === el.dataset.pose)) el.animate(all.map(([pose, offset]) => ({ offset, opacity: pose === el.dataset.pose ? 1 : 0, easing: 'step-end' })), { duration: ms, delay, fill: 'backwards' });
  });
}
function swap(box) {
  const f = box.querySelector('.mascot'), from = f.querySelector('.' + duo.cat); duo.cat = duo.cat === 'boops' ? 'sunshine' : 'boops'; const to = f.querySelector('.' + duo.cat);
  dressDuo(f); f.classList.add('both'); act(box, duo.cat === 'boops' ? 'sunshine' : 'boops', ACTS[duo.cat === 'boops' ? 'sunshine' : 'boops'].away, 800); act(box, duo.cat, ACTS[duo.cat].here, 1150, 330);
  for (const c of [from, to]) Object.assign(c.style, { transformBox: 'fill-box', transformOrigin: '50% 100%' });
  from.animate(AWAY.map((transform, i) => ({ transform, opacity: i < 3 ? 1 : i < 4 ? .9 : 0 })), { duration: 800, easing: 'linear', fill: 'forwards' });
  to.animate(HERE.map((transform, i) => ({ transform, opacity: i ? 1 : 0 })), { duration: 1150, delay: 330, easing: 'linear', fill: 'backwards' }).finished.then(() => { f.classList.remove('both'); from.getAnimations().forEach(a => a.cancel()); }, () => {});
  move(box, ['coil', '50% 100%', ['none', 'scale(1,.6)', 'scale(1,1.24)', 'none', 'none', 'scale(1,.58)', 'scale(1,1.2)', 'scale(1,.9)', 'none'], 1480, { ease: 'linear' }]);
}

/* ---------- Playing them ---------- */
// The figure as real shapes rather than a flat picture, so its parts can move
export const mascot = id => `<svg class="mascot"${id === 'pixel' ? ` data-cat="${duo.cat}" data-goggles="${duo.goggles}"` : ''} viewBox="700 660 200 240" aria-hidden="true">${FIGURES[id]}</svg>`;

function move(box, [part, from, frames, ms, { times = 1, ease = SOFT, step = 0, fade } = {}]) {
  return [...box.querySelectorAll('.' + part)].map((el, i) => {
    Object.assign(el.style, { transformBox: 'fill-box', transformOrigin: from });
    return el.animate(frames ? { transform: frames } : { opacity: fade }, { duration: ms, iterations: times, easing: ease, delay: i * step });
  });
}
function bits(box, looks, n, path) {
  range(n).forEach(i => {
    const e = document.createElement('i'), { frames, ms, wait = 0, size, left, top } = path(i);
    e.className = 'bit'; e.innerHTML = looks[i % looks.length];
    Object.assign(e.style, { left: left + '%', top: top + '%', width: size, height: size });
    box.append(e);
    e.animate(frames, { duration: ms, delay: wait, easing: 'cubic-bezier(.15,.6,.5,1)', fill: 'both' }).finished.then(() => e.remove(), () => e.remove());
  });
}
const turn = () => rnd(-160, 160).toFixed(0) + 'deg';
const upward = (n, w = 0) => i => ({ size: '19%', left: 50 + (i - (n - 1) / 2) * 17, top: 34, ms: 1300, wait: w + i * 130,
  frames: [{ transform: 'translate(-50%,40%) scale(.3)', opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .9 }, { transform: `translate(${rnd(-110, 10).toFixed(0)}%,-330%) rotate(${rnd(-16, 16).toFixed(0)}deg) scale(1)`, opacity: 0 }] });
const outward = (n, w = 0) => i => { const a = -Math.PI * (.06 + .88 * i / (n - 1)), r = rnd(300, 430); return { size: '19%', left: 50, top: 56, ms: 1100, wait: w,
  frames: [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .9 }, { transform: `translate(${(Math.cos(a) * r - 50).toFixed(0)}%,${(Math.sin(a) * r - 30).toFixed(0)}%) rotate(${turn()}) scale(1)`, opacity: 0 }] }; };
const falling = (rise, h) => i => { const y0 = rise ? h + 20 : -30, y1 = rise ? -40 : h + 30; return { size: `${rnd(13, 22).toFixed(0)}px`, left: (i * 37 + 6) % 97, top: 0, ms: rnd(1900, 2900), wait: rnd(0, 900),
  frames: [{ transform: `translateY(${y0}px)` }, { transform: `translate(${rnd(-40, 40).toFixed(0)}px,${y1}px) rotate(${rise ? '0deg' : turn()})` }] }; };

// Stops everything at once (but not the wind in a cat's scarf), so a tile in hand or a new move never waits for a figure
export function rest(box) {
  box.querySelectorAll('.mascot *').forEach(e => e.getAnimations().forEach(a => a.animationName || a.cancel()));
  box.querySelector('.both')?.classList.remove('both');
  box.querySelectorAll('.bit').forEach(e => e.remove());
}
// what: 'tap', 'clear', 'win' or 'ohno'. sky is the box the winning shower falls through.
export function play(box, id, what, sky) {
  const m = MOVES[id], w = m.wait || 0;
  rest(box);
  if (m.swap && what === 'ohno') act(box, duo.cat, ACTS[duo.cat].ohno, 1300);
  if (m.swap && what === 'tap') act(box, duo.cat, ACTS[duo.cat].tap, 900);
  if (m.swap && what === 'win') act(box, duo.cat, hops(duo.cat, 6), 2880);
  if (what === 'ohno') return move(box, ['all', '50% 100%', ['none', 'scale(1.08,.8)', 'scale(1.08,.8) rotate(-4deg)', 'scale(1.08,.8) rotate(4deg)', 'scale(1.08,.8)', 'none'], 1300]);
  if (what === 'tap' && m.swap) { duo.goggles = duo.goggles === 'up' ? 'down' : 'up'; dressDuo(box.querySelector('.mascot')); }
  if (what === 'tap') { m.tap.forEach(x => move(box, x)); if (m.up) bits(box, m.up, m.few || 3, upward(m.few || 3)); return; }
  if (what === 'clear' && m.swap) swap(box); else m.cheer.forEach(x => move(box, what === 'win' ? [x[0], x[1], x[2], x[3], { ...x[4], times: (x[4]?.times || 1) * 2 }] : x));
  bits(box, m.out || m.up, 8, m.out ? outward(8, w) : upward(8));
  if (what === 'win' && sky) { sky.querySelectorAll('.bit').forEach(e => e.remove()); bits(sky, m.rain, sky.clientWidth > 700 ? 44 : 26, falling(m.rise, sky.clientHeight)); }
}
