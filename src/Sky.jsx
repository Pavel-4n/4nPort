import { useEffect, useRef } from "react";

// Builds a soft cloud texture that repeats seamlessly (fractal value noise).
function makeCloudCanvas(seed) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const data = image.data;

  const hash = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const smooth = (t) => t * t * (3 - 2 * t);
  const noise = (x, y, period) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const u = smooth(x - xi);
    const v = smooth(y - yi);
    const x0 = xi % period;
    const x1 = (x0 + 1) % period;
    const y0 = yi % period;
    const y1 = (y0 + 1) % period;
    const top = hash(x0, y0) + (hash(x1, y0) - hash(x0, y0)) * u;
    const bottom = hash(x0, y1) + (hash(x1, y1) - hash(x0, y1)) * u;
    return top + (bottom - top) * v;
  };

  for (let y = 0; y < size; y++) {
    const ny = y / size;
    for (let x = 0; x < size; x++) {
      const nx = x / size;
      let value = 0;
      let amplitude = 0.5;
      for (let period = 4; period <= 32; period *= 2) {
        value += amplitude * noise(nx * period, ny * period, period);
        amplitude *= 0.5;
      }
      const i = (y * size + x) * 4;
      data[i] = 190;
      data[i + 1] = 206;
      data[i + 2] = 232;
      data[i + 3] = Math.max(0, Math.min(1, (value - 0.36) * 2.6)) * 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

// Pre-renders the light-mode sun rays once so rotation is a single drawImage.
function makeRaysCanvas() {
  const size = 512;
  const half = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");

  const glow = ctx.createRadialGradient(half, half, 0, half, half, half * 0.64);
  glow.addColorStop(0, "rgba(255, 244, 200, 0.95)");
  glow.addColorStop(0.375, "rgba(255, 232, 160, 0.35)");
  glow.addColorStop(1, "rgba(255, 232, 160, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  const deg = Math.PI / 180;
  for (let a = 0; a < 360; a += 24) {
    const drawRay = (startDeg, endDeg, alpha) => {
      const mid = ((startDeg + endDeg) / 2) * deg;
      const spread = ((endDeg - startDeg) / 2) * deg;
      ctx.beginPath();
      ctx.moveTo(half, half);
      ctx.arc(half, half, half, mid - spread, mid + spread);
      ctx.closePath();
      ctx.fillStyle = `rgba(255, 247, 214, ${alpha})`;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(half, half);
      ctx.arc(half, half, half, mid - spread * 0.5, mid + spread * 0.5);
      ctx.closePath();
      ctx.fillStyle = `rgba(255, 247, 214, ${alpha * 0.8})`;
      ctx.fill();
    };
    drawRay(a, a + 5, 0.35);
    drawRay(a + 13, a + 18, 0.22);
  }

  ctx.globalCompositeOperation = "destination-in";
  const mask = ctx.createRadialGradient(half, half, half * 0.16, half, half, half);
  mask.addColorStop(0, "rgba(0,0,0,1)");
  mask.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, size, size);
  ctx.globalCompositeOperation = "source-over";

  return canvas;
}

const CLOUD_LAYERS = [
  { seed: 1, tile: 700, speed: 110, parallax: -0.08, scale: 1, scaleScroll: 0, yOffset: 0 },
  { seed: 2, tile: 1100, speed: 75, parallax: 0.14, scale: 1.15, scaleScroll: 0.00012, yOffset: 300 },
  { seed: 3, tile: 1600, speed: 50, parallax: -0.22, scale: 1.3, scaleScroll: 0.00025, yOffset: 700 },
];

const BUCKET_COUNT = 4;
const DARK_RAIN_COLORS = Array.from(
  { length: BUCKET_COUNT },
  (_, i) => `rgba(200, 220, 255, ${(0.42 * (0.45 + (i / (BUCKET_COUNT - 1)) * 0.55)).toFixed(3)})`,
);
const LIGHT_RAIN_COLORS = Array.from(
  { length: BUCKET_COUNT },
  (_, i) => `rgba(40, 70, 110, ${(0.35 * (0.45 + (i / (BUCKET_COUNT - 1)) * 0.55)).toFixed(3)})`,
);
const RAIN_WIDTHS = Array.from(
  { length: BUCKET_COUNT },
  (_, i) => 1.3 * (0.45 + (i / (BUCKET_COUNT - 1)) * 0.55),
);

function mod(n, m) {
  return ((n % m) + m) % m;
}

export default function Sky() {
  const rainRef = useRef(null);

  useEffect(() => {
    const canvas = rainRef.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;

    const clouds = CLOUD_LAYERS.map((layer) => {
      const tileCanvas = makeCloudCanvas(layer.seed);
      return {
        ...layer,
        pattern: ctx.createPattern(tileCanvas, "repeat"),
        baseSize: tileCanvas.width,
      };
    });
    const raysCanvas = makeRaysCanvas();

    let width = 0;
    let height = 0;
    let buckets = [];

    const resize = (force = false) => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      // Ignore small height-only resizes caused by iOS Safari collapsing its URL bar on scroll
      if (!force && width === nextW && Math.abs(nextH - height) < 160) return;

      const ratio = Math.min(window.devicePixelRatio || 1, isCoarse ? 1.25 : 1.5);
      const sameWidth = width === nextW;
      width = nextW;
      height = sameWidth ? Math.max(nextH, height) : nextH;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      const total = Math.min(isCoarse ? 140 : 220, Math.floor(width / 5));
      buckets = Array.from({ length: BUCKET_COUNT }, () => []);
      for (let i = 0; i < total; i++) {
        const depth = 0.35 + Math.random() * 0.65;
        const b = Math.min(BUCKET_COUNT - 1, Math.floor(((depth - 0.35) / 0.65) * BUCKET_COUNT));
        buckets[b].push({
          x: Math.random() * width,
          y: Math.random() * height,
          depth,
        });
      }
    };

    let frame = 0;
    let elapsed = 0;
    let last = performance.now();
    let lastY = window.scrollY;
    let gust = 0;
    let hidden = document.hidden;

    const drawClouds = (scrollY, cloudOpacity) => {
      ctx.save();
      ctx.globalAlpha = cloudOpacity;
      for (const layer of clouds) {
        if (!layer.pattern) continue;
        const s = layer.scale + scrollY * layer.scaleScroll;
        const tile = layer.tile * s;
        const drift = (elapsed / layer.speed) * layer.tile;
        const offsetX = mod(scrollY * layer.parallax - drift, tile);
        const offsetY = mod(layer.yOffset, tile);
        const scale = tile / layer.baseSize;
        ctx.save();
        ctx.translate(offsetX, offsetY);
        ctx.scale(scale, scale);
        ctx.fillStyle = layer.pattern;
        ctx.fillRect(
          -offsetX / scale,
          -offsetY / scale,
          width / scale,
          height / scale,
        );
        ctx.restore();
      }
      ctx.restore();
    };

    const drawRays = (scrollY) => {
      const raySize = Math.max(width, height) * 2;
      const angle = ((elapsed / 60) * Math.PI * 2) + (scrollY * 0.02 * Math.PI) / 180;
      const breathe = 0.85 + 0.15 * Math.sin((elapsed / 6) * Math.PI);
      ctx.save();
      ctx.globalAlpha = breathe;
      ctx.translate(width, 0);
      ctx.rotate(angle);
      ctx.drawImage(raysCanvas, -raySize / 2, -raySize / 2, raySize, raySize);
      ctx.restore();
    };

    const drawRain = (dt, light) => {
      const slant = 0.45 + gust * 0.45;
      const colors = light ? LIGHT_RAIN_COLORS : DARK_RAIN_COLORS;
      const fallBase = 720 * (1 + gust) * dt;
      const lenBase = 34 * (1 + gust * 0.5);

      ctx.lineCap = "round";
      for (let b = 0; b < BUCKET_COUNT; b++) {
        const drops = buckets[b];
        if (!drops.length) continue;
        ctx.strokeStyle = colors[b];
        ctx.lineWidth = RAIN_WIDTHS[b];
        ctx.beginPath();
        for (let i = 0; i < drops.length; i++) {
          const drop = drops[i];
          const fall = fallBase * drop.depth;
          drop.y += fall;
          drop.x -= fall * slant;
          if (drop.y > height) drop.y -= height + 40;
          if (drop.x < 0) drop.x += width;
          const length = lenBase * drop.depth;
          ctx.moveTo(drop.x, drop.y);
          ctx.lineTo(drop.x + length * slant, drop.y - length);
        }
        ctx.stroke();
      }
    };

    const draw = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!still) elapsed += dt;

      const rawY = window.scrollY;
      const scrollY = Math.min(rawY, 1600);
      gust += (Math.min(Math.abs(rawY - lastY) / 25, 2) - gust) * 0.08;
      lastY = rawY;

      const light = document.documentElement.dataset.theme === "light";
      ctx.clearRect(0, 0, width, height);

      drawClouds(scrollY, light ? 0.5 : 0.3);
      if (light) drawRays(scrollY);
      drawRain(still ? 0 : dt, light);

      const shadeAlpha = Math.min(rawY / 420, 1) * 0.18;
      if (shadeAlpha > 0.001) {
        ctx.fillStyle = light
          ? `rgba(238, 250, 247, ${shadeAlpha.toFixed(3)})`
          : `rgba(7, 18, 17, ${shadeAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
      }

      if (!still && !hidden) frame = requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!still && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };

    const onResize = () => {
      resize(false);
      if (still) draw(performance.now());
    };

    const themeObserver = still
      ? new MutationObserver(() => draw(performance.now()))
      : null;
    themeObserver?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    resize(true);
    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      themeObserver?.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className="sky" aria-hidden="true">
      <canvas className="rain" ref={rainRef} data-glass-still="" />
    </div>
  );
}
