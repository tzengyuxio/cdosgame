// PNG export for BoxViewer: re-renders the current CSS 3D view with three.js
// (browsers cannot rasterise CSS 3D transforms) over the chosen background.
// Loaded on demand from the viewer's download button.
import * as THREE from 'three';
import { woodCanvas, TABLE } from './woodTexture.js';

const load = (src) => new Promise((ok, fail) => {
  const img = new Image();
  img.onload = () => ok(img);
  img.onerror = fail;
  img.src = src;
});

// The scan as the viewer sees it: turned upright when `rot` is set.
async function upright(sc) {
  const img = await load(sc.src);
  if (!sc.rot) return img;
  const c = document.createElement('canvas');
  c.width = img.naturalHeight; c.height = img.naturalWidth;
  const ctx = c.getContext('2d');
  ctx.translate(c.width / 2, c.height / 2);
  ctx.rotate((sc.rot * Math.PI) / 180);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  return c;
}

async function drawScan(ctx, sc, x, y, w, h) {
  const im = await upright(sc);
  const W = im.naturalWidth ?? im.width, H = im.naturalHeight ?? im.height;
  const [rx, ry, rw, rh] = sc.rect;
  ctx.drawImage(im, rx * W, ry * H, rw * W, rh * H, x, y, w, h);
}

// Inset shading matching the CSS faces' `box-shadow: inset 0 0 12px`.
function vignette(ctx, w, h) {
  const b = Math.max(4, Math.min(w, h) * 0.04);
  for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [
    [0, 0, b, 0, 0, 0, b, h], [w, 0, w - b, 0, w - b, 0, b, h],
    [0, 0, 0, b, 0, 0, w, b], [0, h, 0, h - b, 0, h - b, w, b],
  ]) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(rx, ry, rw, rh);
  }
}

// One face texture. `face` is the viewer's face data (scan, composite or null).
async function faceTexture(face, w, h, edge) {
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h));
  const ctx = c.getContext('2d');
  ctx.fillStyle = edge; ctx.fillRect(0, 0, c.width, c.height);
  if (face?.fill) {
    ctx.fillStyle = face.fill; ctx.fillRect(0, 0, c.width, c.height);
  } else if (face?.parts) {
    const H = c.height, unit = c.width / face.w;
    let x = 0;
    if (face.parts.start) { const sw = face.parts.start.r * unit; await drawScan(ctx, face.parts.start, 0, 0, sw, H); x = sw; }
    const gw = face.gap * unit;
    const g = ctx.createLinearGradient(x, 0, x + gw, 0);
    g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(0.3, 'rgba(40,40,44,.85)');
    g.addColorStop(0.7, 'rgba(40,40,44,.85)'); g.addColorStop(1, 'rgba(255,255,255,.18)');
    ctx.fillStyle = g; ctx.fillRect(x, 0, gw, H);
    if (face.parts.end) await drawScan(ctx, face.parts.end, x + gw, 0, c.width - x - gw, H);
  } else if (face) {
    await drawScan(ctx, face, 0, 0, c.width, c.height);
  }
  vignette(ctx, c.width, c.height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Backgrounds mirror the viewer's CSS ones (data-bg on .box3d).
function paintBackground(ctx, bg, w, h) {
  if (bg === 'clear') return;
  const r = Math.hypot(w, h) / 2;
  const radial = (a, b) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, r);
    g.addColorStop(0, a); g.addColorStop(1, b);
    return g;
  };
  if (bg === 'light') ctx.fillStyle = radial('#fbfaf7', '#d9d4ca');
  else if (bg === 'studio') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.62, '#ecebe8'); g.addColorStop(1, '#cfccc6');
    ctx.fillStyle = g;
  } else if (bg === 'wood') {
    // CSS: radial-gradient(ellipse at 50% 40%, #3a2c22, #15100c 75%) — farthest-corner ellipse.
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, '#3a2c22'); g.addColorStop(0.75, '#15100c'); g.addColorStop(1, '#15100c');
    ctx.save();
    ctx.translate(w / 2, h * 0.4);
    ctx.scale(Math.SQRT2 * w / 2, Math.SQRT2 * h * 0.6);
    ctx.fillStyle = g; ctx.fillRect(-2, -2, 4, 4);
    ctx.restore();
    return;
  } else ctx.fillStyle = radial('#3a3a3a', '#111');
  ctx.fillRect(0, 0, w, h);
}

/**
 * @param {object} o
 * @param {object} o.faces   viewer face data keyed front/back/left/right/top/bottom
 * @param {number} o.hw      box height / width
 * @param {number} o.d       box depth / width
 * @param {number} o.rx      CSS rotateX (deg)
 * @param {number} o.ry      CSS rotateY (deg)
 * @param {number} o.zoom    CSS scale
 * @param {number} o.boxPx   on-screen box width in CSS px (before zoom)
 * @param {number} o.persp   CSS perspective (px)
 * @param {number} o.width   viewport width (CSS px)
 * @param {number} o.height  viewport height (CSS px)
 * @param {string} o.bg      background key
 * @param {string} o.edge    fill colour for faces without a scan
 * @param {number} [o.scale] output pixels per CSS px
 * @returns {Promise<Blob>}
 */
export async function snapshot(o) {
  const scale = o.scale ?? 2;
  const W = Math.round(o.width * scale), H = Math.round(o.height * scale);
  const px = 1024; // texture px per box width
  const dims = { front: [1, o.hw], back: [1, o.hw], left: [o.d, o.hw], right: [o.d, o.hw], top: [1, o.d], bottom: [1, o.d] };
  const tex = {};
  for (const [k, [w, h]] of Object.entries(dims)) tex[k] = await faceTexture(o.faces[k], w * px, h * px, o.edge);
  // BoxGeometry material order: +x, -x, +y, -y, +z, -z. Tints match the CSS filters.
  const order = [['right', 0.8], ['left', 1], ['top', 1], ['bottom', 0.6], ['front', 1], ['back', 1]];
  const mats = order.map(([k, l]) => new THREE.MeshBasicMaterial({ map: tex[k], color: new THREE.Color(l, l, l) }));
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, o.hw, o.d), mats);
  // CSS rotateX(a) rotateY(b) with y pointing down = three rotation.x -a around rotation.y b.
  const view = new THREE.Group();
  view.rotation.x = (-o.rx * Math.PI) / 180;
  view.scale.setScalar(o.zoom);
  mesh.rotation.y = (o.ry * Math.PI) / 180;
  view.add(mesh);
  const scene = new THREE.Scene();
  scene.add(view);
  if (o.bg === 'wood') {
    const wt = new THREE.CanvasTexture(woodCanvas());
    wt.colorSpace = THREE.SRGBColorSpace;
    wt.flipY = false; // canvas top = near edge, as in the CSS plane
    wt.anisotropy = 8;
    const table = new THREE.Mesh(new THREE.PlaneGeometry(TABLE.w, TABLE.d),
      new THREE.MeshBasicMaterial({ map: wt, transparent: true, depthWrite: false }));
    table.rotation.x = -Math.PI / 2;
    table.position.set(0, -o.hw / 2 - 0.004, -TABLE.back);
    table.renderOrder = -2;
    view.add(table);
  }
  // Floor shadow: same plane and gradient as the CSS .box3d-floor.
  if (o.bg !== 'clear') {
    const shade = o.bg === 'light' || o.bg === 'studio' ? 0.3 : 0.6;
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g2 = c.getContext('2d');
    const g = g2.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, `rgba(0,0,0,${shade})`); g.addColorStop(0.55, `rgba(0,0,0,${shade * 0.45})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    g2.fillStyle = g; g2.fillRect(0, 0, 256, 256);
    const ft = new THREE.CanvasTexture(c);
    ft.colorSpace = THREE.SRGBColorSpace;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(1.4, o.d * 2.2),
      new THREE.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -o.hw / 2 - 0.002;
    floor.renderOrder = -1;
    mesh.add(floor);
  }
  // Same framing as the screen: CSS perspective p px == camera p/boxPx units away.
  const dist = o.persp / o.boxPx;
  const fov = (2 * Math.atan(o.height / 2 / o.persp) * 180) / Math.PI;
  const cam = new THREE.PerspectiveCamera(fov, W / H, 0.01, 100);
  cam.position.set(0, 0, dist);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.render(scene, cam);

  const out = document.createElement('canvas');
  out.width = W; out.height = H;
  const ctx = out.getContext('2d');
  paintBackground(ctx, o.bg, W, H);
  ctx.drawImage(renderer.domElement, 0, 0);
  renderer.dispose();
  Object.values(tex).forEach(t => t.dispose());
  return new Promise(ok => out.toBlob(ok, 'image/png'));
}
