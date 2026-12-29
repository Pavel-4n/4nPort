import { useEffect, useRef } from "react";

// Builds a soft cloud texture that repeats seamlessly (fractal value noise).
function makeCloudTexture(seed) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);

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
    const at = (dx, dy) => hash((xi + dx) % period, (yi + dy) % period);
    const top = at(0, 0) + (at(1, 0) - at(0, 0)) * u;
    const bottom = at(0, 1) + (at(1, 1) - at(0, 1)) * u;
    return top + (bottom - top) * v;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let value = 0;
      let amplitude = 0.5;
      for (let period = 4; period <= 64; period *= 2) {
        value +=
          amplitude * noise((x / size) * period, (y / size) * period, period);
        amplitude *= 0.5;
      }
      const i = (y * size + x) * 4;
      image.data[i] = 190;
      image.data[i + 1] = 206;
      image.data[i + 2] = 232;
      image.data[i + 3] = Math.max(0, Math.min(1, (value - 0.36) * 2.6)) * 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

export default function Sky() {
  const skyRef = useRef(null);
  const rainRef = useRef(null);


  useEffect(() => {
    const sky = skyRef.current;
    const canvas = rainRef.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    sky.querySelectorAll(".clouds").forEach((layer, i) => {
      layer.style.backgroundImage = `url(${makeCloudTexture(i + 1)})`;
    });

    let width = 0;
    let height = 0;
    let drops = [];
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      drops = Array.from({ length: Math.min(260, width / 5) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        depth: 0.35 + Math.random() * 0.65,
      }));
    };

    let frame = 0;
    let last = performance.now();
    let lastY = window.scrollY;
    let gust = 0; // grows while scrolling, then settles

    const draw = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const y = window.scrollY;
      gust += (Math.min(Math.abs(y - lastY) / 25, 2) - gust) * 0.08;
      lastY = y;

      const slant = 0.45 + gust * 0.45; // sideways distance per unit fallen
      const light = document.documentElement.dataset.theme === "light";
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      for (const drop of drops) {
        const fall = 720 * drop.depth * (1 + gust) * dt;
        drop.y += fall;
        drop.x -= fall * slant;
        if (drop.y > height) drop.y -= height + 40;
        if (drop.x < 0) drop.x += width;
        const length = 34 * drop.depth * (1 + gust * 0.5);
        ctx.strokeStyle = light
          ? `rgba(40, 70, 110, ${0.35 * drop.depth})`
          : `rgba(200, 220, 255, ${0.42 * drop.depth})`;
        ctx.lineWidth = drop.depth * 1.3;
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x + length * slant, drop.y - length);
        ctx.stroke();
      }
      if (!still) frame = requestAnimationFrame(draw);
    };

    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="sky" ref={skyRef} aria-hidden="true">
      <div className="cloud-layer cloud-far">
        <div className="clouds" />
      </div>
      <div className="cloud-layer cloud-mid">
        <div className="clouds" />
      </div>
      <div className="cloud-layer cloud-near">
        <div className="clouds" />
      </div>
      <div className="rays" />
      <canvas className="rain" ref={rainRef} />
      <div className="sky-shade" />
    </div>
  );
}
