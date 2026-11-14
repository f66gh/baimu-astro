import { setupCanvas, css, text, onResize, onTheme } from './common.js';

const $ = (id) => document.getElementById(id);
let N = 16;

// Fixed spectral coefficients R_k (k = 0..4), representing a smooth global kernel in frequency space.
const R_COEFFS = [0.24, 0.21, 0.15, 0.09, 0.05];
// Fixed 3-tap discrete CNN weights [left, center, right].
const CNN_WEIGHTS = { '-1': 0.45, '0': 0.95, '1': 0.45 };

function evalFnoKernel(dx, kmax) {
  let sum = R_COEFFS[0];
  for (let k = 1; k <= kmax; k++) {
    sum += 2 * R_COEFFS[k] * Math.cos(2 * Math.PI * k * dx);
  }
  return sum;
}

function drawAxisAndSamples(ctx, w, h, pad, yZero, yScale, targetIdx, mode, kmax) {
  const plotW = w - pad.l - pad.r;
  const xOf = (u) => pad.l + u * plotW;
  const yOf = (val) => yZero - val * yScale;

  // Grid & baseline
  ctx.strokeStyle = css('--grid');
  ctx.lineWidth = 1;
  for (let g = 0; g <= 4; g++) {
    const gx = xOf(g / 4);
    ctx.beginPath();
    ctx.moveTo(gx, pad.t);
    ctx.lineTo(gx, h - pad.b);
    ctx.stroke();
    text(ctx, (g / 4).toFixed(2), gx, h - 6, css('--muted'), 'center', 11);
  }

  ctx.strokeStyle = css('--line');
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(pad.l, yZero);
  ctx.lineTo(w - pad.r, yZero);
  ctx.stroke();
  text(ctx, '0', pad.l - 8, yZero + 4, css('--muted'), 'right', 11);

  const xm = targetIdx / N;

  if (mode === 'cnn') {
    // Highlight CNN physical receptive field band [m-1, m+1]
    const leftU = Math.max(0, (targetIdx - 1.5) / N);
    const rightU = Math.min(1, (targetIdx + 1.5) / N);
    ctx.fillStyle = css('--c2');
    ctx.globalAlpha = 0.11;
    ctx.fillRect(xOf(leftU), pad.t, xOf(rightU) - xOf(leftU), h - pad.t - pad.b);
    ctx.globalAlpha = 1;

    for (let n = 0; n < N; n++) {
      const diff = n - targetIdx;
      const weight = CNN_WEIGHTS[String(diff)] ?? 0;
      const px = xOf(n / N);
      const py = yOf(weight);
      const active = weight !== 0;
      const isCenter = n === targetIdx;

      if (active) {
        ctx.strokeStyle = isCenter ? css('--c4') : css('--c2');
        ctx.lineWidth = N >= 64 ? 2 : 2.5;
        ctx.beginPath();
        ctx.moveTo(px, yZero);
        ctx.lineTo(px, py);
        ctx.stroke();
      }

      ctx.fillStyle = isCenter ? css('--c4') : (active ? css('--c2') : css('--muted'));
      ctx.globalAlpha = active ? 1 : 0.4;
      ctx.beginPath();
      ctx.arc(px, py, active ? (N >= 64 ? 3.2 : 4.5) : (N >= 64 ? 2 : 2.8), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  } else {
    // Full-domain highlight band for FNO
    ctx.fillStyle = css('--c1');
    ctx.globalAlpha = 0.07;
    ctx.fillRect(pad.l, pad.t, plotW, h - pad.t - pad.b);
    ctx.globalAlpha = 1;

    // Smooth continuous kernel curve kappa(x_m - x) over x in [0, 1]
    ctx.strokeStyle = css('--c1');
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const steps = 240;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const val = evalFnoKernel(xm - u, kmax);
      const px = xOf(u);
      const py = yOf(val);
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Sampled discrete stems on current grid N
    for (let n = 0; n < N; n++) {
      const u = n / N;
      const val = evalFnoKernel(xm - u, kmax);
      const px = xOf(u);
      const py = yOf(val);
      const isCenter = n === targetIdx;

      ctx.strokeStyle = isCenter ? css('--c4') : css('--c3');
      ctx.globalAlpha = isCenter ? 1 : 0.55;
      ctx.lineWidth = N >= 64 ? 1.2 : 1.8;
      ctx.beginPath();
      ctx.moveTo(px, yZero);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = isCenter ? css('--c4') : css('--c3');
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(px, py, isCenter ? 5 : (N >= 64 ? 2.6 : 3.8), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Target marker label
  const tx = xOf(xm);
  ctx.strokeStyle = css('--c4');
  ctx.setLineDash([4, 3]);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(tx, pad.t);
  ctx.lineTo(tx, h - pad.b);
  ctx.stroke();
  ctx.setLineDash([]);
  text(ctx, `m=${targetIdx} (x=${xm.toFixed(2)})`, Math.min(Math.max(tx, pad.l + 52), w - pad.r - 52), pad.t + 11, css('--c4'), 'center', 11);
}

function render() {
  const posInput = $('pos');
  const m = Math.min(N - 1, +posInput.value);
  const kmax = +$('kmax').value;
  const xm = m / N;

  $('lbl-pos').textContent = `${xm.toFixed(2)} (下标 m=${m})`;
  $('lbl-kmax').textContent = `±${kmax}（共 ${2 * kmax + 1} 个频率）`;

  const cnnPct = ((Math.min(N, 3) / N) * 100).toFixed(1);
  $('cnn-rf').textContent = `物理感受野：3/${N} = ${cnnPct}%`;
  $('fno-rf').textContent = `物理感受野：${N}/${N} = 100%（随 N 不变）`;

  const pad = { l: 34, r: 18, t: 18, b: 22 };
  const cH = 152;

  const c1 = setupCanvas($('cv-cnn'), cH);
  drawAxisAndSamples(c1.ctx, c1.w, c1.h, pad, cH - 34, 92, m, 'cnn', kmax);

  const c2 = setupCanvas($('cv-fno'), cH);
  drawAxisAndSamples(c2.ctx, c2.w, c2.h, pad, cH - 44, 68, m, 'fno', kmax);
}

document.querySelectorAll('button[data-n]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const nextN = +btn.dataset.n;
    const ratio = (+$('pos').value) / N;
    N = nextN;
    document.querySelectorAll('button[data-n]').forEach((b) => {
      const active = b === btn;
      b.classList.toggle('primary', active);
      b.setAttribute('aria-pressed', String(active));
    });
    const pos = $('pos');
    pos.max = String(N - 1);
    pos.value = String(Math.min(N - 1, Math.round(ratio * N)));
    render();
  });
});

$('pos').addEventListener('input', render);
$('kmax').addEventListener('input', render);
onResize(render);
onTheme(render);
render();
