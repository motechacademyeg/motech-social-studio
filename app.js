import {
  BRAND_PRESETS,
  FORMATS,
  contrastColor,
  exportName,
  findFormat,
  gradientPoints,
  normalizeColor,
  safeZoneFor,
  textAnchorY,
  wrapText,
} from './editor.js';

const $ = (id) => document.getElementById(id);
const canvas = $('canvas');
const ctx = canvas.getContext('2d');

const state = {
  formatId: 'square',
  from: '#0d1117',
  to: '#123c33',
  angle: 135,
  overlay: 35,
  bgImage: null,
  title: 'أكاديمية مو تك',
  subtitle: 'تعلّم البرمجة من الصفر — مجانًا',
  size: 76,
  color: '#ffffff',
  align: 'right',
  anchor: 'center',
  shadow: 'yes',
  logo: null,
  logoSize: 140,
  logoCorner: 'tr',
  guides: 'no',
};

/* ---------------- formats ---------------- */

function renderFormats() {
  const box = $('sizes');
  box.replaceChildren();
  for (const format of FORMATS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'size';
    button.setAttribute('aria-pressed', String(format.id === state.formatId));
    const strong = document.createElement('strong');
    strong.textContent = format.label;
    const span = document.createElement('span');
    span.textContent = `${format.hint} · ${format.width}×${format.height}`;
    button.append(strong, span);
    button.addEventListener('click', () => {
      state.formatId = format.id;
      renderFormats();
      render();
    });
    box.append(button);
  }
}

function renderPresets() {
  const box = $('presets');
  box.replaceChildren();
  for (const preset of BRAND_PRESETS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'preset';
    button.textContent = preset.label;
    button.style.borderColor = preset.accent;
    button.addEventListener('click', () => {
      state.from = preset.from;
      state.to = preset.to;
      $('from').value = preset.from;
      $('to').value = preset.to;
      state.color = contrastColor(preset.from);
      $('color').value = state.color;
      render();
    });
    box.append(button);
  }
}

/* ---------------- drawing ---------------- */

function drawBackground(width, height) {
  if (state.bgImage) {
    const image = state.bgImage;
    const scale = Math.max(width / image.width, height / image.height);
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;
    ctx.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);

    if (state.overlay > 0) {
      ctx.fillStyle = `rgba(0,0,0,${state.overlay / 100})`;
      ctx.fillRect(0, 0, width, height);
    }
    return;
  }

  const points = gradientPoints(state.angle, width, height);
  const gradient = ctx.createLinearGradient(points.x0, points.y0, points.x1, points.y1);
  gradient.addColorStop(0, normalizeColor(state.from, '#0d1117'));
  gradient.addColorStop(1, normalizeColor(state.to, '#123c33'));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

function drawText(width, height, zone) {
  const innerWidth = width - zone.left - zone.right;
  const titleSize = state.size;
  const subtitleSize = Math.max(16, Math.round(state.size * 0.45));
  const lineHeight = (size) => Math.round(size * 1.32);

  ctx.direction = 'rtl';
  ctx.textBaseline = 'top';
  ctx.textAlign = state.align === 'center' ? 'center' : state.align === 'left' ? 'left' : 'right';

  const x = state.align === 'center' ? width / 2 : state.align === 'left' ? zone.left : width - zone.right;

  const measureWith = (size, weight) => (text) => {
    ctx.font = `${weight} ${size}px "Segoe UI", Tahoma, "Noto Naskh Arabic", "Geeza Pro", sans-serif`;
    return ctx.measureText(text).width;
  };

  const titleLines = wrapText(state.title, innerWidth, measureWith(titleSize, '800'));
  const subtitleLines = state.subtitle
    ? wrapText(state.subtitle, innerWidth, measureWith(subtitleSize, '400'))
    : [];

  const blockHeight =
    titleLines.length * lineHeight(titleSize) +
    (subtitleLines.length ? subtitleLines.length * lineHeight(subtitleSize) + Math.round(subtitleSize * 0.7) : 0);

  let y = textAnchorY(state.anchor, height, zone);
  if (state.anchor === 'center') y -= Math.round(blockHeight / 2);
  if (state.anchor === 'bottom') y -= blockHeight;

  if (state.shadow === 'yes') {
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = Math.round(titleSize * 0.18);
    ctx.shadowOffsetY = Math.round(titleSize * 0.06);
  } else {
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
  }

  ctx.fillStyle = normalizeColor(state.color, '#ffffff');

  for (const line of titleLines) {
    ctx.font = `800 ${titleSize}px "Segoe UI", Tahoma, "Noto Naskh Arabic", "Geeza Pro", sans-serif`;
    ctx.fillText(line, x, y);
    y += lineHeight(titleSize);
  }

  if (subtitleLines.length) {
    y += Math.round(subtitleSize * 0.7);
    ctx.font = `400 ${subtitleSize}px "Segoe UI", Tahoma, "Noto Naskh Arabic", "Geeza Pro", sans-serif`;
    ctx.globalAlpha = 0.92;
    for (const line of subtitleLines) {
      ctx.fillText(line, x, y);
      y += lineHeight(subtitleSize);
    }
    ctx.globalAlpha = 1;
  }

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
}

function drawLogo(width, height, zone) {
  if (!state.logo) return;
  const image = state.logo;
  const scale = state.logoSize / Math.max(image.width, image.height);
  const drawWidth = Math.round(image.width * scale);
  const drawHeight = Math.round(image.height * scale);
  let x;
  let y;
  if (state.logoCorner === 'tl') {
    x = zone.left;
    y = zone.top;
  } else if (state.logoCorner === 'br') {
    x = width - zone.right - drawWidth;
    y = height - zone.bottom - drawHeight;
  } else if (state.logoCorner === 'bl') {
    x = zone.left;
    y = height - zone.bottom - drawHeight;
  } else {
    x = width - zone.right - drawWidth;
    y = zone.top;
  }

  ctx.drawImage(image, Math.round(x), Math.round(y), drawWidth, drawHeight);
}

function drawGuides(width, height, zone) {
  if (state.guides !== 'yes') return;
  ctx.save();
  ctx.strokeStyle = 'rgba(63,208,160,0.9)';
  ctx.setLineDash([18, 14]);
  ctx.lineWidth = Math.max(3, Math.round(width * 0.004));
  ctx.strokeRect(zone.left, zone.top, width - zone.left - zone.right, height - zone.top - zone.bottom);
  ctx.restore();
}

function render() {
  const format = findFormat(state.formatId);
  if (canvas.width !== format.width || canvas.height !== format.height) {
    canvas.width = format.width;
    canvas.height = format.height;
  }

  const zone = safeZoneFor(format.id, format.width, format.height);

  ctx.clearRect(0, 0, format.width, format.height);
  drawBackground(format.width, format.height);
  drawText(format.width, format.height, zone);
  drawLogo(format.width, format.height, zone);
  drawGuides(format.width, format.height, zone);

  $('meta').textContent = `${format.width} × ${format.height} بكسل`;
}

/* ---------------- inputs ---------------- */

function bind(id, key, transform = (value) => value, after = render) {
  const element = $(id);
  element.addEventListener('input', () => {
    state[key] = transform(element.value);
    after();
  });
}

bind('from', 'from');
bind('to', 'to');
bind('angle', 'angle', Number);
bind('overlay', 'overlay', Number);
bind('title', 'title');
bind('subtitle', 'subtitle');
bind('size', 'size', Number);
bind('color', 'color');
bind('align', 'align');
bind('anchor', 'anchor');
bind('shadow', 'shadow');
bind('logo-size', 'logoSize', Number);
bind('logo-corner', 'logoCorner');
bind('guides', 'guides');

function loadImageFile(input, key, after) {
  input.addEventListener('change', () => {
    const file = input.files && input.files[0];
    if (!file) {
      state[key] = null;
      after();
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        state[key] = image;
        after();
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

loadImageFile($('bg-image'), 'bgImage', render);
loadImageFile($('logo-image'), 'logo', render);

/* ---------------- export ---------------- */

function download(kind) {
  const format = findFormat(state.formatId);
  const restore = state.guides;
  state.guides = 'no';
  render();

  const mime = kind === 'jpg' ? 'image/jpeg' : 'image/png';
  const dataUrl = canvas.toDataURL(mime, 0.92);
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = exportName(format.id, kind);
  link.click();

  state.guides = restore;
  render();
}

$('png').addEventListener('click', () => download('png'));
$('jpg').addEventListener('click', () => download('jpg'));

$('copy').addEventListener('click', async () => {
  const restore = state.guides;
  state.guides = 'no';
  render();
  try {
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    $('copy').textContent = 'اتنسخت ✓';
  } catch {
    $('copy').textContent = 'المتصفح مش بيسمح';
  }
  setTimeout(() => {
    $('copy').textContent = 'انسخ الصورة';
  }, 1800);
  state.guides = restore;
  render();
});

$('reset').addEventListener('click', () => {
  state.from = '#0d1117';
  state.to = '#123c33';
  state.angle = 135;
  state.overlay = 35;
  state.bgImage = null;
  state.title = 'أكاديمية مو تك';
  state.subtitle = 'تعلّم البرمجة من الصفر — مجانًا';
  state.size = 76;
  state.color = '#ffffff';
  state.align = 'right';
  state.anchor = 'center';
  state.shadow = 'yes';
  state.logo = null;
  state.logoSize = 140;
  state.logoCorner = 'tr';
  state.guides = 'no';

  $('from').value = state.from;
  $('to').value = state.to;
  $('angle').value = String(state.angle);
  $('overlay').value = String(state.overlay);
  $('bg-image').value = '';
  $('title').value = state.title;
  $('subtitle').value = state.subtitle;
  $('size').value = String(state.size);
  $('color').value = state.color;
  $('align').value = state.align;
  $('anchor').value = state.anchor;
  $('shadow').value = state.shadow;
  $('logo-image').value = '';
  $('logo-size').value = String(state.logoSize);
  $('logo-corner').value = state.logoCorner;
  $('guides').value = state.guides;
  render();
});

/* ---------------- boot ---------------- */

const params = new URLSearchParams(location.search);
const requestedFormat = params.get('format');
if (requestedFormat) state.formatId = findFormat(requestedFormat).id;

renderFormats();
renderPresets();
render();
