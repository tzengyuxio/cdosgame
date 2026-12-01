// Procedural tabletop for BoxViewer's 木桌 background, shared by the CSS view
// and the PNG export so both show the same surface. Planks run left-right;
// canvas top is the near edge, and the far edge fades out into the wall.
let cached = null;

export function woodCanvas() {
  if (cached) return cached;
  const W = 1024, H = 640;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  // Deterministic noise so every render matches.
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const planks = 7, ph = H / planks;
  for (let p = 0; p < planks; p++) {
    const y0 = p * ph;
    const l = 30 + rnd() * 8, hue = 24 + rnd() * 6;
    ctx.fillStyle = `hsl(${hue} 45% ${l}%)`;
    ctx.fillRect(0, y0, W, ph);
    // Grain: long wavy streaks, lighter and darker than the plank.
    for (let g = 0; g < 70; g++) {
      const y = y0 + rnd() * ph, amp = 1 + rnd() * 3, freq = 0.004 + rnd() * 0.01, ph0 = rnd() * 6;
      ctx.strokeStyle = rnd() < 0.5 ? `hsla(${hue} 50% ${l - 10}% / .35)` : `hsla(${hue + 4} 55% ${l + 10}% / .25)`;
      ctx.lineWidth = 0.6 + rnd() * 1.6;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 16) {
        const yy = Math.min(y0 + ph - 1, Math.max(y0 + 1, y + Math.sin(x * freq + ph0) * amp));
        x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
      }
      ctx.stroke();
    }
    // Seam between planks.
    ctx.fillStyle = 'rgba(20,10,4,.55)';
    ctx.fillRect(0, y0, W, 2);
  }
  // Varnish sheen across the middle.
  const sheen = ctx.createLinearGradient(0, 0, 0, H);
  sheen.addColorStop(0, 'rgba(255,230,200,0)');
  sheen.addColorStop(0.45, 'rgba(255,230,200,.10)');
  sheen.addColorStop(1, 'rgba(255,230,200,0)');
  ctx.fillStyle = sheen; ctx.fillRect(0, 0, W, H);
  // Fade the far edge and both sides into the wall.
  ctx.globalCompositeOperation = 'destination-out';
  const far = ctx.createLinearGradient(0, H * 0.55, 0, H);
  far.addColorStop(0, 'rgba(0,0,0,0)'); far.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.fillStyle = far; ctx.fillRect(0, 0, W, H);
  for (const [x0, x1] of [[0, W * 0.18], [W, W * 0.82]]) {
    const side = ctx.createLinearGradient(x0, 0, x1, 0);
    side.addColorStop(0, 'rgba(0,0,0,1)'); side.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = side; ctx.fillRect(0, 0, W, H);
  }
  ctx.globalCompositeOperation = 'source-over';
  cached = c;
  return c;
}

// Table size and placement in box widths (box width = 1); depth reaches further back.
export const TABLE = { w: 5, d: 3.2, back: 0.9 };
