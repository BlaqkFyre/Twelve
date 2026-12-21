// One line chart for two players, with a crosshair and values on hover, touch or arrow keys.
import { esc } from './util.js';

const W = 360, H = 190, L = 34, R = 12, T = 12, B = 26;

export function lineChart({ names, series, labels, title, target }) {
  const all = [...series.flat(), 0, ...(target ? [target] : [])];
  const step = [5, 10, 20, 25, 50, 100, 200].find(s => (Math.max(...all) - Math.min(...all)) / s <= 5) || 500;
  const lo = Math.floor(Math.min(...all) / step) * step, hi = Math.ceil(Math.max(...all) / step) * step || step;
  const n = labels.length;
  const x = i => (n < 2 ? (L + W - R) / 2 : L + i * (W - L - R) / (n - 1));
  const y = v => T + (hi - v) * (H - T - B) / (hi - lo);
  const ticks = []; for (let v = lo; v <= hi; v += step) ticks.push(v);
  const every = Math.ceil(n / 8);
  return `<figure class="chart" style="margin:0" tabindex="0" role="img" aria-label="${esc(title)}" data-chart="${esc(JSON.stringify({ names, series, labels, xs: labels.map((_, i) => x(i)) }))}">
    <div class="legend">${names.map((nm, i) => `<span><i class="key k${i}"></i>${esc(nm)}</span>`).join('')}</div>
    <svg viewBox="0 0 ${W} ${H}">
      ${ticks.map(v => `<line class="g" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
      ${labels.map((t, i) => (i % every ? '' : `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${esc(t)}</text>`)).join('')}
      <line class="cross" y1="${T}" y2="${H - B}" visibility="hidden"/>
      ${series.map((s, k) => `<path class="s${k}" d="${s.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join('')}"/>${s.map((v, i) => `<circle class="s${k}" cx="${x(i)}" cy="${y(v)}" r="4.5"/>`).join('')}`).join('')}
    </svg><div class="tip" hidden></div></figure>`;
}

export function wireCharts(root) {
  root.querySelectorAll('[data-chart]').forEach(el => {
    const { names, series, labels, xs } = JSON.parse(el.dataset.chart);
    const svg = el.querySelector('svg'), tip = el.querySelector('.tip'), cross = el.querySelector('.cross');
    let at = -1;
    const show = i => {
      at = i;
      cross.setAttribute('visibility', i < 0 ? 'hidden' : 'visible'); tip.hidden = i < 0;
      if (i < 0) return;
      cross.setAttribute('x1', xs[i]); cross.setAttribute('x2', xs[i]);
      tip.innerHTML = `<b>${esc(labels[i])}</b>${names.map((n, k) => `<br><i class="key k${k}"></i>${esc(n)}: ${series[k][i]}`).join('')}`;
      const px = xs[i] / W * svg.clientWidth + 10;
      tip.style.left = `${Math.max(4, Math.min(px + 12, el.clientWidth - tip.offsetWidth - 4))}px`;
      if (px + 12 + tip.offsetWidth > el.clientWidth) tip.style.left = `${Math.max(4, px - tip.offsetWidth - 12)}px`;
    };
    const near = e => { const r = svg.getBoundingClientRect(), p = (e.clientX - r.left) / r.width * W; show(xs.reduce((b, v, i) => (Math.abs(v - p) < Math.abs(xs[b] - p) ? i : b), 0)); };
    el.addEventListener('pointermove', near); el.addEventListener('pointerdown', near);
    el.addEventListener('pointerleave', () => show(-1)); el.addEventListener('blur', () => show(-1));
    el.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); show(Math.max(0, Math.min(labels.length - 1, at + d))); }
    });
  });
}
