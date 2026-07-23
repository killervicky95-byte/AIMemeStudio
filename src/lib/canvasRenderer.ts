import type { Layer, MemeProject } from '../types';
import { FILTER_CSS } from '../types';

const imageCache: Record<string, HTMLImageElement> = {};
(window as any).__memeImageCache = imageCache;

export function preloadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    if (imageCache[src]) { resolve(imageCache[src]); return; }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { imageCache[src] = img; resolve(img); };
    img.onerror = reject;
    img.src = src;
  });
}

export function renderToCanvas(project: MemeProject, canvas: HTMLCanvasElement, scale = 1): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = project.canvasWidth, h = project.canvasHeight;
  canvas.width = w * scale; canvas.height = h * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, w, h);
  if (project.background && project.background !== 'transparent') {
    ctx.fillStyle = project.background;
    ctx.fillRect(0, 0, w, h);
  }
  for (const layer of project.layers) {
    if (!layer.visible) continue;
    renderLayer(ctx, layer);
  }
}

function renderLayer(ctx: CanvasRenderingContext2D, layer: Layer): void {
  ctx.save();
  ctx.globalAlpha = layer.opacity;
  ctx.globalCompositeOperation = layer.blendMode === 'normal' ? 'source-over' : (layer.blendMode as GlobalCompositeOperation);
  const cx = layer.x + layer.width / 2;
  const cy = layer.y + layer.height / 2;
  ctx.translate(cx, cy);
  ctx.rotate((layer.rotation * Math.PI) / 180);

  if (layer.type === 'text' && layer.text && layer.textStyle) renderText(ctx, layer);
  else if (layer.type === 'image' && layer.src) renderImage(ctx, layer);
  else if (layer.type === 'sticker' && layer.text) renderSticker(ctx, layer);
  else if (layer.type === 'shape') renderShape(ctx, layer);
  else if (layer.type === 'drawing' && layer.points) renderDrawing(ctx, layer);

  ctx.restore();
}

function renderText(ctx: CanvasRenderingContext2D, layer: Layer): void {
  if (!layer.text || !layer.textStyle) return;
  const ts = layer.textStyle;
  const rawText = ts.uppercase ? layer.text.toUpperCase() : layer.text;
  ctx.font = `${ts.fontStyle} ${ts.fontWeight} ${ts.fontSize}px ${ts.fontFamily}`;
  ctx.textAlign = ts.align;
  ctx.textBaseline = 'middle';

  // Word-wrap: split text into lines that fit within layer.width (with margins)
  const margin = 16;
  const maxWidth = layer.width - margin * 2;
  const lines = wrapText(ctx, rawText, maxWidth);
  const lineHeight = ts.fontSize * ts.lineHeight;
  const totalHeight = lines.length * lineHeight;
  const startY = -(totalHeight / 2) + lineHeight / 2;

  // Background pill (if enabled) — sized to wrapped text
  if (ts.background) {
    let maxW = 0;
    for (const ln of lines) maxW = Math.max(maxW, ctx.measureText(ln).width);
    const tw = maxW + margin * 2, th = totalHeight + 16;
    ctx.fillStyle = ts.background;
    roundRect(ctx, -tw / 2, -th / 2, tw, th, ts.borderRadius);
    ctx.fill();
  }

  // Subtle shadow only when enabled — professional, not flashy
  if (ts.shadow) {
    ctx.shadowColor = ts.shadowColor;
    ctx.shadowBlur = ts.shadowBlur;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
  }

  // Fill style: gradient or solid
  if (ts.gradient) {
    const g = ctx.createLinearGradient(-layer.width / 2, 0, layer.width / 2, 0);
    g.addColorStop(0, ts.gradientFrom); g.addColorStop(1, ts.gradientTo);
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = ts.color;
  }

  // Draw each wrapped line with stroke (outline) for readability
  if (ts.strokeWidth > 0) {
    ctx.strokeStyle = ts.strokeColor;
    ctx.lineWidth = ts.strokeWidth;
    ctx.lineJoin = 'round';
    for (let i = 0; i < lines.length; i++) {
      ctx.strokeText(lines[i], 0, startY + i * lineHeight);
    }
  }
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], 0, startY + i * lineHeight);
  }
}

// Word-wrap algorithm: breaks long text into lines that fit maxWidth.
// Handles explicit \n line breaks and wraps long words if needed.
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const explicitLines = text.split('\n');
  const result: string[] = [];
  for (const line of explicitLines) {
    const words = line.split(' ');
    let current = '';
    for (const word of words) {
      const test = current ? current + ' ' + word : word;
      if (ctx.measureText(test).width <= maxWidth || !current) {
        current = test;
      } else {
        result.push(current);
        current = word;
      }
    }
    if (current) result.push(current);
  }
  return result;
}

function renderImage(ctx: CanvasRenderingContext2D, layer: Layer): void {
  if (!layer.src) return;
  const img = imageCache[layer.src];
  if (!img) return;
  ctx.save();
  if (layer.flipH) ctx.scale(-1, 1);
  if (layer.flipV) ctx.scale(1, -1);
  const parts: string[] = [];
  if (layer.filter && layer.filter !== 'none') parts.push(FILTER_CSS[layer.filter]);
  if (layer.brightness && layer.brightness !== 100) parts.push(`brightness(${layer.brightness}%)`);
  if (layer.contrast && layer.contrast !== 100) parts.push(`contrast(${layer.contrast}%)`);
  if (layer.saturation && layer.saturation !== 100) parts.push(`saturate(${layer.saturation}%)`);
  if (layer.blur && layer.blur > 0) parts.push(`blur(${layer.blur}px)`);
  if (layer.hue && layer.hue !== 0) parts.push(`hue-rotate(${layer.hue}deg)`);
  if (parts.length) ctx.filter = parts.join(' ');
  ctx.drawImage(img, -layer.width / 2, -layer.height / 2, layer.width, layer.height);
  ctx.restore();
}

function renderSticker(ctx: CanvasRenderingContext2D, layer: Layer): void {
  if (!layer.text) return;
  ctx.font = `${layer.height}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(layer.text, 0, 0);
}

// Auto-contrast: returns white text + black stroke for dark backgrounds,
// black text + white stroke for bright backgrounds.
// Used by AI meme generation to ensure readability without manual tuning.
export function autoContrastColors(brightness: number): { color: string; strokeColor: string } {
  if (brightness < 128) {
    return { color: '#ffffff', strokeColor: '#000000' };
  }
  return { color: '#000000', strokeColor: '#ffffff' };
}

function renderShape(ctx: CanvasRenderingContext2D, layer: Layer): void {
  const w = layer.width, h = layer.height;
  ctx.fillStyle = layer.fillColor || '#ffffff';
  ctx.strokeStyle = layer.strokeColor || '#000000';
  ctx.lineWidth = layer.shapeStrokeWidth || 0;
  switch (layer.shape) {
    case 'rect': roundRect(ctx, -w / 2, -h / 2, w, h, 0); ctx.fill(); if (layer.shapeStrokeWidth) ctx.stroke(); break;
    case 'circle': ctx.beginPath(); ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill(); if (layer.shapeStrokeWidth) ctx.stroke(); break;
    case 'triangle': ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.closePath(); ctx.fill(); if (layer.shapeStrokeWidth) ctx.stroke(); break;
    case 'star': drawStar(ctx, 0, 0, 5, w / 2, w / 4); ctx.fill(); if (layer.shapeStrokeWidth) ctx.stroke(); break;
    case 'heart': drawHeart(ctx, 0, 0, w, h); ctx.fill(); if (layer.shapeStrokeWidth) ctx.stroke(); break;
    case 'arrow': ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2 - h / 2, 0); ctx.lineTo(w / 2 - h / 2, -h / 2); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2 - h / 2, h / 2); ctx.lineTo(w / 2 - h / 2, 0); ctx.closePath(); ctx.fill(); break;
    case 'line': ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineWidth = h || 4; ctx.strokeStyle = layer.fillColor || '#000000'; ctx.stroke(); break;
    case 'speech': drawSpeech(ctx, -w / 2, -h / 2, w, h); ctx.fill(); if (layer.shapeStrokeWidth) ctx.stroke(); break;
  }
}

function renderDrawing(ctx: CanvasRenderingContext2D, layer: Layer): void {
  if (!layer.points || layer.points.length < 2) return;
  ctx.strokeStyle = layer.drawColor || '#000000';
  ctx.lineWidth = layer.drawWidth || 4;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(layer.points[0].x, layer.points[0].y);
  for (let i = 1; i < layer.points.length; i++) ctx.lineTo(layer.points[i].x, layer.points[i].y);
  ctx.stroke();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, spikes: number, outerR: number, innerR: number) {
  let rot = (Math.PI / 2) * 3; const step = Math.PI / spikes;
  ctx.beginPath(); ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR); rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR); rot += step;
  }
  ctx.lineTo(cx, cy - outerR); ctx.closePath();
}
function drawHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number) {
  const tch = h * 0.3;
  ctx.beginPath(); ctx.moveTo(cx, cy + h / 2);
  ctx.bezierCurveTo(cx - w / 2, cy + tch, cx - w / 2, cy - h / 2, cx, cy - tch);
  ctx.bezierCurveTo(cx + w / 2, cy - h / 2, cx + w / 2, cy + tch, cx, cy + h / 2);
  ctx.closePath();
}
function drawSpeech(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const r = 16;
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + w * 0.7, y + h); ctx.lineTo(x + w * 0.6, y + h + 20); ctx.lineTo(x + w * 0.5, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}

export function exportCanvas(project: MemeProject, format: 'png' | 'jpeg' | 'webp', quality = 0.92, scale = 1, transparent = false): string {
  const canvas = document.createElement('canvas');
  const rp = transparent ? { ...project, background: 'transparent' } : project;
  renderToCanvas(rp, canvas, scale);
  const mime = format === 'png' ? 'image/png' : format === 'jpeg' ? 'image/jpeg' : 'image/webp';
  return canvas.toDataURL(mime, quality);
}

export function downloadCanvas(project: MemeProject, format: 'png' | 'jpeg' | 'webp' | 'pdf' | 'svg', options: { quality?: string; transparent?: boolean } = {}): void {
  const qMap: Record<string, number> = { standard: 1, high: 2, ultra: 3, '4k': 4 };
  const scale = qMap[options.quality || 'high'] || 2;
  if (format === 'pdf') {
    const canvas = document.createElement('canvas');
    renderToCanvas(project, canvas, scale);
    const imgData = canvas.toDataURL('image/jpeg', 0.85);
    const b64 = imgData.split(',')[1];
    const pdf = buildPDF(canvas.width, canvas.height, b64);
    triggerDownload(new Blob([pdf], { type: 'application/pdf' }), `${project.name}.pdf`);
    return;
  }
  if (format === 'svg') {
    const canvas = document.createElement('canvas');
    renderToCanvas(project, canvas, 1);
    const dataUrl = canvas.toDataURL('image/png');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${project.canvasWidth}" height="${project.canvasHeight}"><image href="${dataUrl}" width="${project.canvasWidth}" height="${project.canvasHeight}"/></svg>`;
    triggerDownload(new Blob([svg], { type: 'image/svg+xml' }), `${project.name}.svg`);
    return;
  }
  const dataUrl = exportCanvas(project, format, 0.92, scale, options.transparent);
  triggerDownload(dataURLToBlob(dataUrl), `${project.name}.${format}`);
}

function dataURLToBlob(dataUrl: string): Blob {
  const [meta, b64] = dataUrl.split(',');
  const mime = meta.match(/:(.*?);/)?.[1] || 'image/png';
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildPDF(w: number, h: number, imgB64: string): string {
  const objs: string[] = [];
  objs.push(`<< /Type /Catalog /Pages 2 0 R >>`);
  objs.push(`<< /Type /Pages /Kids [3 0 R] /Count 1 >>`);
  objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im1 4 0 R >> >> /Contents 5 0 R >>`);
  objs.push(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgB64.length} >>\nstream\n${atob(imgB64)}\nendstream`);
  objs.push(`<< /Length 44 >>\nstream\nq ${w} 0 0 ${h} 0 0 cm /Im1 Do Q\nendstream`);
  let body = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (let i = 0; i < objs.length; i++) { offsets.push(body.length); body += `${i + 1} 0 obj\n${objs[i]}\nendobj\n`; }
  const xrefPos = body.length;
  body += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) body += String(off).padStart(10, '0') + ' 00000 n \n';
  body += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
  return body;
}

export function generateThumbnail(project: MemeProject): string {
  const canvas = document.createElement('canvas');
  const scale = 200 / Math.max(project.canvasWidth, project.canvasHeight);
  renderToCanvas(project, canvas, scale);
  return canvas.toDataURL('image/jpeg', 0.6);
}
