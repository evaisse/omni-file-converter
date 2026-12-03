import { jpegToPdf } from './pdf.js';
import { messages, detectLang } from './i18n.js';

const $ = (id) => document.getElementById(id);
const canvas = $('view');
const ctx = canvas.getContext('2d');
let bmp = null;
let scale = 1;
let crop = null; // {x,y,w,h} in image pixels
let drag = null;

function setLang(l) {
  document.documentElement.lang = l;
  localStorage.setItem('lang', l);
  $('lang').value = l;
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = messages[l][el.dataset.i18n];
  document.title = messages[l].title;
}

function draw() {
  if (!bmp) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  if (!crop) return;
  const r = { x: crop.x * scale, y: crop.y * scale, w: crop.w * scale, h: crop.h * scale };
  ctx.fillStyle = 'rgba(0,0,0,.5)';
  ctx.fillRect(0, 0, canvas.width, r.y);
  ctx.fillRect(0, r.y + r.h, canvas.width, canvas.height - r.y - r.h);
  ctx.fillRect(0, r.y, r.x, r.h);
  ctx.fillRect(r.x + r.w, r.y, canvas.width - r.x - r.w, r.h);
  ctx.strokeStyle = '#fff';
  ctx.strokeRect(r.x, r.y, r.w, r.h);
}

function resetCrop() {
  crop = bmp ? { x: 0, y: 0, w: bmp.width, h: bmp.height } : null;
  draw();
}

$('file').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  bmp = await createImageBitmap(f);
  scale = Math.min(1, 800 / bmp.width, 600 / bmp.height);
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  $('editor').hidden = false;
  resetCrop();
});

function pos(e) {
  const b = canvas.getBoundingClientRect();
  const cl = (v, m) => Math.min(Math.max(v, 0), m);
  return {
    x: cl((e.clientX - b.left) * (canvas.width / b.width) / scale, bmp.width),
    y: cl((e.clientY - b.top) * (canvas.height / b.height) / scale, bmp.height),
  };
}
canvas.addEventListener('pointerdown', (e) => {
  if (!bmp) return;
  canvas.setPointerCapture(e.pointerId);
  drag = pos(e);
});
canvas.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const p = pos(e);
  crop = { x: Math.min(drag.x, p.x), y: Math.min(drag.y, p.y), w: Math.abs(p.x - drag.x), h: Math.abs(p.y - drag.y) };
  draw();
});
canvas.addEventListener('pointerup', () => {
  drag = null;
  if (crop && (crop.w < 2 || crop.h < 2)) resetCrop();
});

$('reset').addEventListener('click', resetCrop);

$('convert').addEventListener('click', async () => {
  if (!bmp || !crop) return;
  const w = Math.round(crop.w), h = Math.round(crop.h);
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const c = out.getContext('2d');
  c.fillStyle = '#fff';
  c.fillRect(0, 0, w, h);
  c.drawImage(bmp, Math.round(crop.x), Math.round(crop.y), w, h, 0, 0, w, h);
  const blob = await new Promise((r) => out.toBlob(r, 'image/jpeg', 0.92));
  const pdf = jpegToPdf(new Uint8Array(await blob.arrayBuffer()), w, h);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
  a.download = 'converted.pdf';
  a.click();
  URL.revokeObjectURL(a.href);
});

for (const l of Object.keys(messages)) $('lang').add(new Option({ en: 'English', fr: 'Français', es: 'Español', zh: '中文' }[l], l));
$('lang').addEventListener('change', (e) => setLang(e.target.value));
setLang(localStorage.getItem('lang') || detectLang());
