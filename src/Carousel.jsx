import { useState, useEffect, useRef } from "react";

const base = import.meta.env.BASE_URL;

function Ipod({ screen, alt }) {
  return (
    <div className="ipod">
      <img
        className="ipod-photo"
        src={`${base}shots/ipod-nano7.jpg`}
        alt=""
        draggable="false"
      />
      <img className="ipod-screen" src={screen} alt={alt} draggable="false" />
    </div>
  );
}

// Cover Flow of screenshots on iPods. Swipe, use the arrows or click a side one.
export default function Carousel({ title, shots }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef(null);
  const count = shots.length;
  const go = (step) => setIndex((i) => (i + step + count) % count);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), 3800);
    return () => clearTimeout(timer);
  }, [index, paused, count]);

  return (
    <div
      className="carousel"
      data-reveal
      aria-roledescription="carousel"
      aria-label={`${title} screenshots`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <div
        className="stage"
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={(e) => {
          const moved = e.clientX - (startX.current ?? e.clientX);
          if (Math.abs(moved) > 40) go(moved < 0 ? 1 : -1);
        }}
      >
        {shots.map((shot, i) => {
          // Shortest way around the loop: ..., -1, 0, 1, ...
          let offset = (i - index + count) % count;
          if (offset > count / 2) offset -= count;
          return (
            <figure
              key={shot.file}
              className={`slide${offset === 0 ? " current" : ""}`}
              style={{
                "--s": Math.sign(offset),
                "--d": Math.abs(offset),
              }}
              onClick={() => setIndex(i)}
            >
              <Ipod
                screen={`${base}shots/${shot.file}.png`}
                alt={`${title}: ${shot.caption}`}
              />
              <div className="reflection" aria-hidden="true">
                <Ipod screen={`${base}shots/${shot.file}.png`} alt="" />
              </div>
              <figcaption>{shot.caption}</figcaption>
            </figure>
          );
        })}
      </div>

      <div className="controls">
        <button type="button" onClick={() => go(-1)} aria-label="Previous">
          ‹
        </button>
        {shots.map((shot, i) => (
          <button
            type="button"
            key={shot.file}
            className={`dot${i === index ? " on" : ""}`}
            onClick={() => setIndex(i)}
            aria-label={shot.caption}
          />
        ))}
        <button type="button" onClick={() => go(1)} aria-label="Next">
          ›
        </button>
      </div>
    </div>
  );
}
