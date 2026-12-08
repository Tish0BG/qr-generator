// Поддръжка на кирилица и други не-ASCII символи
qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];

const $ = (id) => document.getElementById(id);
const textEl = $('text');
const sizeEl = $('size');
const eclEl = $('ecl');
const fgEl = $('fg');
const bgEl = $('bg');
const canvas = $('canvas');
const errorEl = $('error');
const pngBtn = $('png');
const svgBtn = $('svg');

const QUIET_ZONE = 4; // модули празно поле около кода

let current = null;

function build() {
  const text = textEl.value;
  if (!text.trim()) {
    return showError('Въведи текст, за да се генерира QR код.');
  }
  try {
    const qr = qrcode(0, eclEl.value); // 0 = автоматичен избор на версия
    qr.addData(text, 'Byte');
    qr.make();
    current = qr;
    errorEl.hidden = true;
    canvas.hidden = false;
    setButtons(true);
    draw();
  } catch (e) {
    showError('Текстът е твърде дълъг за QR код. Съкрати го или намали корекцията на грешки.');
  }
}

function showError(msg) {
  current = null;
  errorEl.textContent = msg;
  errorEl.hidden = false;
  canvas.hidden = true;
  setButtons(false);
}

function setButtons(enabled) {
  pngBtn.disabled = !enabled;
  svgBtn.disabled = !enabled;
}

function draw() {
  const count = current.getModuleCount();
  const total = count + QUIET_ZONE * 2;
  const size = parseInt(sizeEl.value, 10);
  const cell = Math.max(1, Math.floor(size / total));
  const px = cell * total;

  canvas.width = px;
  canvas.height = px;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgEl.value;
  ctx.fillRect(0, 0, px, px);
  ctx.fillStyle = fgEl.value;
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (current.isDark(r, c)) {
        ctx.fillRect((c + QUIET_ZONE) * cell, (r + QUIET_ZONE) * cell, cell, cell);
      }
    }
  }
}

function toSvg() {
  const count = current.getModuleCount();
  const total = count + QUIET_ZONE * 2;
  let path = '';
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (current.isDark(r, c)) {
        path += `M${c + QUIET_ZONE} ${r + QUIET_ZONE}h1v1h-1z`;
      }
    }
  }
  const size = sizeEl.value;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges">` +
    `<rect width="100%" height="100%" fill="${bgEl.value}"/>` +
    `<path d="${path}" fill="${fgEl.value}"/></svg>`;
}

function download(url, name) {
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

pngBtn.addEventListener('click', () => {
  if (current) download(canvas.toDataURL('image/png'), 'qr-code.png');
});

svgBtn.addEventListener('click', () => {
  if (!current) return;
  const blob = new Blob([toSvg()], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  download(url, 'qr-code.svg');
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

textEl.addEventListener('input', build);
eclEl.addEventListener('change', build);
sizeEl.addEventListener('change', () => current && draw());
fgEl.addEventListener('input', () => current && draw());
bgEl.addEventListener('input', () => current && draw());

build();
