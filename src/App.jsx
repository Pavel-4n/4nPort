import { useState, useEffect } from "react";
import "@zakisheriff/liquid-glass/styles.css";
import {
  LiquidGlassFilter,
  GlassButton,
  GlassSwitch,
  GlassTabDock,
} from "@zakisheriff/liquid-glass";
import Sky from "./Sky.jsx";
import Carousel from "./Carousel.jsx";

const projects = [
  {
    id: "custom-eq",
    title: "Custom EQ",
    meta: "iPod nano 7th Gen · NanoApps · Audio DSP",
    body: [
      "A 5-band live biquad peaking filter equalizer built for the iPod nano 7th generation, bringing tailored bass-boost profiles directly to the NanoApps ecosystem.",
      "Designed around clean, low-overhead audio processing so it runs smoothly on legacy Apple hardware without sacrificing battery life or responsiveness.",
    ],
    shots: [
      { file: "eq-3", caption: "Five sliders" },
      { file: "eq-2", caption: "Presets" },
      { file: "eq-1", caption: "Home screen" },
    ],
    details: [
      ["Bands", "60 · 230 · 910 · 3.6k · 14k Hz"],
      ["Range", "−12 to +12 dB"],
      ["Language", "C"],
    ],
    url: "https://github.com/Pavel-4n/ipodnano7-customEQ",
  },
  {
    id: "folio-7",
    title: "Folio 7 English",
    meta: "iPod nano 7th Gen · Translation Fork · ABI2",
    body: [
      "An unofficial English translation fork of the Folio 7 reader (nano7-reader), packaged with ready-to-install ABI2 builds for the iPod nano 7th generation.",
      "Includes localized menus and interface labels to make reading on the nano 7th gen accessible outside the original language release.",
    ],
    shots: [
      { file: "folio-1", caption: "Shelf" },
      { file: "folio-2", caption: "Chapters" },
      { file: "folio-3", caption: "Settings" },
      { file: "folio-5", caption: "Fonts" },
      { file: "folio-4", caption: "Delete mode" },
    ],
    details: [
      ["Reads", "TXT, images · EPUB, PDF, CBZ via Studio"],
      ["Tested on", "2012 iPod nano 7"],
      ["Original", "wxhwxhwxh2002/nano7-reader"],
    ],
    url: "https://github.com/Pavel-4n/nano7-reader-English",
  },
];

// Sample text: replace with your real plans.
const forecast = [
  ["Today", "🎧", "Tuning EQ presets by ear"],
  ["Soon", "📚", "More translation polish for Folio 7"],
  ["Later", "🛠️", "Another tiny NanoApp"],
  ["Someday", "✨", "Something for an even older iPod"],
];

const bands = [
  ["60", 9],
  ["230", -4],
  ["910", -7],
  ["3.6k", -2],
  ["14k", 4],
];

const navItems = [
  { id: "top", label: "Overview" },
  { id: "custom-eq", label: "Custom EQ" },
  { id: "folio-7", label: "Folio 7" },
  { id: "about", label: "About" },
];

const icon = (d) => (
  <svg className="dock-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

const dockItems = [
  { label: "Home", icon: icon("M4 11 12 4l8 7v9h-5v-6H9v6H4Z") },
  { label: "EQ", icon: icon("M6 4v16M12 4v16M18 4v16M4 15h4M10 8h4M16 13h4") },
  { label: "Folio", icon: icon("M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14") },
  { label: "About", icon: icon("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 8c1-4 4-6 8-6s7 2 8 6") },
];

const searchGlyph = icon("M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.7-1.8L20 20");

// Saved choices; storage can be blocked, so both calls may fail quietly.
const load = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const save = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The choice just won't be remembered.
  }
};

// Splits a heading into letters so each one can fly in separately.
function FlyText({ text }) {
  return (
    <span className="fly" aria-label={text} role="text">
      {[...text].map((char, i) => (
        <span key={i} aria-hidden="true" style={{ "--i": i }}>
          {char === " " ? "\u00a0" : char}
        </span>
      ))}
    </span>
  );
}

export default function App() {
  const [darkMode, setDarkMode] = useState(() => load("theme") !== "light");
  const [activeId, setActiveId] = useState("top");

  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const matches = projects.filter((p) =>
    [p.title, p.meta, ...p.body, ...p.details.flat()]
      .join(" ")
      .toLowerCase()
      .includes(needle),
  );

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      darkMode ? "dark" : "light",
    );
  }, [darkMode]);

  useEffect(() => {
    save("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // Scroll blur, parallax and active nav link (CSS variables avoid re-renders)
  useEffect(() => {
    const onScroll = () => {
      const root = document.documentElement.style;
      const y = window.scrollY;
      root.setProperty("--scroll-progress", Math.min(y / 420, 1).toFixed(3));
      root.setProperty("--scroll-y", Math.min(y, 1600).toFixed(0));

      const atEnd =
        window.innerHeight + y >= document.documentElement.scrollHeight - 4;
      let current = "top";
      for (const { id } of navItems) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) {
          current = id;
        }
      }
      setActiveId(atEnd ? navItems[navItems.length - 1].id : current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Fly-in on scroll: elements replay each time they re-enter from below
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
          } else if (entry.boundingClientRect.top > 0) {
            entry.target.classList.remove("in");
          }
        });
      },
      { threshold: 0.12 },
    );
    document
      .querySelectorAll("[data-reveal]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <LiquidGlassFilter>
      <Sky />

      <nav className="navbar">
        <div className="nav-inner">
          <a
            href="#top"
            className="nav-brand"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("top");
            }}
          >
            Pavel-4n
          </a>

          <div className="nav-right">
            <div className="nav-links">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={activeId === item.id ? "active" : ""}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                >
                  <span>{item.label}</span>
                </a>
              ))}
              <a
                href="https://github.com/Pavel-4n"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
            </div>

            <div className="theme-switch-wrap">
              <svg className="switch-icon" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
              </svg>
              <GlassSwitch
                checked={darkMode}
                onChange={setDarkMode}
                aria-label="Toggle dark mode"
              />
              <svg className="switch-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
              </svg>
            </div>
          </div>
        </div>
      </nav>

      <main className="container">
        <header id="top" className="hero">
          <div className="hero-main" data-reveal>
            <a
              className="app-icon"
              href="https://github.com/Pavel-4n"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="app-icon-face">
                <img
                  src={`${import.meta.env.BASE_URL}shots/avatar.png`}
                  alt=""
                  width="96"
                  height="96"
                />
              </span>
              <span>Pavel-4n</span>
            </a>
            <div className="hero-eyebrow">iPod nano 7th Gen · 2012</div>
            <h1>
              <FlyText text="Legacy Code" />
            </h1>
            <p className="hero-sub">
              Homebrew tools, audio DSP, and open-source software for devices
              Apple no longer updates.
            </p>
          </div>
        </header>

        <section className="card" data-reveal>
          <h2 className="card-title">Up next</h2>
          <ul className="rows">
            {forecast.map(([when, icon, what], i) => (
              <li key={when} className="row" style={{ "--i": i }}>
                <span className="row-key">{when}</span>
                <span aria-hidden="true">{icon}</span>
                <span className="row-value">{what}</span>
              </li>
            ))}
          </ul>
        </section>

        {projects.map((project) => (
          <section
            key={project.id}
            id={project.id}
            className="project"
            hidden={!matches.includes(project)}
          >
            <div className="card" data-reveal>
              <h2 className="section-title">
                <FlyText text={project.title} />
              </h2>
              <div className="section-meta">{project.meta}</div>
              {project.body.map((paragraph, i) => (
                <p key={i} className="section-body">
                  {paragraph}
                </p>
              ))}
              <div className="actions">
                <GlassButton
                  href={project.url}
                  variant="tinted"
                  tint="var(--mint)"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View on GitHub
                </GlassButton>
              </div>
            </div>

            <Carousel title={project.title} shots={project.shots} />

            <div className="card" data-reveal>
              <h3 className="card-title">Details</h3>
              <ul className="rows">
                {project.details.map(([key, value], i) => (
                  <li key={key} className="row" style={{ "--i": i }}>
                    <span className="row-key">{key}</span>
                    <span className="row-value">{value}</span>
                  </li>
                ))}
              </ul>
            </div>

            {project.id === "custom-eq" && (
              <div className="card" data-reveal>
                <h3 className="card-title">Bass Booster</h3>
                <div className="eq">
                  {bands.map(([hz, db], i) => (
                    <div key={hz} className="eq-band" style={{ "--i": i }}>
                      <span>{db > 0 ? `+${db}` : db}</span>
                      <div className="eq-track">
                        <div
                          className="eq-fill"
                          style={{ "--level": (db + 12) / 24 }}
                        />
                      </div>
                      <span>{hz}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        ))}

        <section id="about" className="card" data-reveal>
          <h2 className="card-title">About</h2>
          {/* Sample text: rewrite this in your own words. */}
          <p className="section-body">
            Hi, I'm Pavel. I like old hardware, thin fonts and glassy buttons.
            My nano is from 2012 and it still has things left to learn.
          </p>
          <p className="section-body">
            This page is a little mashup of iOS 7's airy weather screens and
            iOS 27's liquid glass.
          </p>
        </section>

        <footer className="footer">
          <span>© 2026 Pavel-4n</span>
          <span>
            iPod photo:{" "}
            <a
              href="https://commons.wikimedia.org/wiki/File:IPod_nano_7G_pink_front.JPG"
              target="_blank"
              rel="noopener noreferrer"
            >
              Katie Chan, CC BY-SA 3.0
            </a>
            , cropped, screen replaced
          </span>
          <a
            href="https://github.com/Pavel-4n"
            target="_blank"
            rel="noopener noreferrer"
          >
            github.com/Pavel-4n
          </a>
        </footer>
      </main>

      <div
        className="dock"
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target.tagName === "INPUT" && matches[0]) {
            scrollToSection(matches[0].id);
          }
        }}
      >
        {needle && (
          <p className="dock-status" aria-live="polite">
            {matches.length
              ? `Found: ${matches.map((p) => p.title).join(", ")}`
              : "No projects match."}
          </p>
        )}
        <GlassTabDock
          aria-label="Sections"
          items={dockItems}
          activeIndex={navItems.findIndex((item) => item.id === activeId)}
          onChange={(i) => scrollToSection(navItems[i].id)}
          searchIcon={searchGlyph}
          searchPlaceholder="Search projects"
          searchValue={query}
          onSearch={setQuery}
        />
      </div>
    </LiquidGlassFilter>
  );
}
