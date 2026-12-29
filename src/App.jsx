import { useState, useEffect } from "react";
import "@zakisheriff/liquid-glass/styles.css";
import { GlassButton, GlassSwitch } from "@zakisheriff/liquid-glass";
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
  ["Today", "Tuning EQ presets by ear"],
  ["Soon", "More translation polish for Folio 7"],
  ["Later", "Another tiny NanoApp"],
  ["Someday", "Something for an even older iPod"],
];

const eqPresets = [
  {
    name: "Bass Booster",
    bands: [
      ["60", 9],
      ["230", -4],
      ["910", -7],
      ["3.6k", -2],
      ["14k", 4],
    ],
  },
  {
    name: "Flat",
    bands: [
      ["60", 0],
      ["230", 0],
      ["910", 0],
      ["3.6k", 0],
      ["14k", 0],
    ],
  },
  {
    name: "Vocal",
    bands: [
      ["60", -3],
      ["230", -1],
      ["910", 5],
      ["3.6k", 6],
      ["14k", 1],
    ],
  },
  {
    name: "Acoustic",
    bands: [
      ["60", 4],
      ["230", 2],
      ["910", -1],
      ["3.6k", 3],
      ["14k", 5],
    ],
  },
  {
    name: "Late Night",
    bands: [
      ["60", 5],
      ["230", 3],
      ["910", 0],
      ["3.6k", -3],
      ["14k", -4],
    ],
  },
];

const changelogRepos = [
  { repo: "Pavel-4n/ipodnano7-customEQ", label: "Custom EQ" },
  { repo: "Pavel-4n/nano7-reader-English", label: "Folio 7" },
];

function formatCommitDate(iso) {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

const devices = [
  {
    name: "iPod nano 7",
    meta: "2012 · Purple · 16 GB",
    image: "shots/ipod-nano7-purple.png",
    details: [
      ["Role", "Primary NanoApps test device"],
      ["Projects", "Custom EQ · Folio 7"],
    ],
  },
  {
    name: "MacBook Pro",
    meta: "2011 · 13-inch",
    image: "shots/macbook-pro-2011.png",
    details: [
      ["Era", "Classic unibody Intel Mac"],
      ["Role", "Legacy tools & tinkering"],
    ],
  },
  {
    name: "iPhone 5s",
    meta: "2012 · White · 32 GB",
    image: "shots/iphone-5s.png",
    details: [
      ["Chip", "Apple A7 (64-bit)"],
      ["Status", "In the collection"],
    ],
  },
  {
    name: "iPhone 5",
    meta: "2012 · Slate · 64 GB",
    image: "shots/iphone-5.png",
    details: [
      ["OS", "iOS 6"],
      ["Note", "Classic skeuomorphic iOS"],
    ],
  },
  {
    name: "iPhone 11",
    meta: "2019 · White · 128 GB",
    image: "shots/iphone-11.png",
    details: [
      ["Status", "Waiting for jailbreak"],
      ["Note", "Kept on current firmware"],
    ],
  },
  {
    name: "iPad (A16)",
    meta: "2025 · Yellow · 128 GB",
    image: "shots/ipad-a16.png",
    details: [
      ["Status", "Waiting for jailbreak"],
      ["Note", "Kept on current firmware"],
    ],
  },
  {
    name: "iPad 3",
    meta: "2012 · White · 32 GB",
    image: "shots/ipad-3.png",
    details: [
      ["Display", "First Retina iPad (2012)"],
      ["Status", "In the collection"],
    ],
  },
];

const navItems = [
  { id: "top", label: "Overview" },
  { id: "custom-eq", label: "Custom EQ" },
  { id: "folio-7", label: "Folio 7" },
  { id: "devices", label: "Devices" },
  { id: "about", label: "About" },
];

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
  const [presetIndex, setPresetIndex] = useState(0);
  const [commits, setCommits] = useState([]);
  const [commitsState, setCommitsState] = useState("loading");
  const activePreset = eqPresets[presetIndex];

  useEffect(() => {
    const controller = new AbortController();
    Promise.all(
      changelogRepos.map(async ({ repo, label }) => {
        const res = await fetch(
          `https://api.github.com/repos/${repo}/commits?per_page=3`,
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error(`GitHub API ${res.status}`);
        const data = await res.json();
        return data.map((item) => ({
          id: item.sha,
          repo: label,
          message: item.commit.message.split("\n")[0],
          date: item.commit.author.date,
          url: item.html_url,
        }));
      }),
    )
      .then((lists) => {
        const merged = lists
          .flat()
          .sort((a, b) => new Date(b.date) - new Date(a.date))
          .slice(0, 6);
        setCommits(merged);
        setCommitsState("ready");
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setCommitsState("error");
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      darkMode ? "dark" : "light",
    );
  }, [darkMode]);

  useEffect(() => {
    save("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // Active nav link on scroll: rAF-throttled using cached offsets (no forced reflows or <html> mutations)
  useEffect(() => {
    let sectionTops = [];
    let maxScroll = 0;
    let rafId = 0;

    const measure = () => {
      sectionTops = navItems
        .map(({ id }) => {
          const el = document.getElementById(id);
          return el ? { id, top: el.offsetTop } : null;
        })
        .filter(Boolean);
      maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
    };

    const updateActive = () => {
      rafId = 0;
      const y = window.scrollY;
      if (y >= maxScroll - 4) {
        setActiveId(navItems[navItems.length - 1].id);
        return;
      }
      const threshold = y + window.innerHeight * 0.4;
      let current = "top";
      for (const item of sectionTops) {
        if (item.top < threshold) current = item.id;
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateActive);
    };

    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    updateActive();
    document.fonts?.ready.then(onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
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
    <>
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
            {forecast.map(([when, what], i) => (
              <li key={when} className="row" style={{ "--i": i }}>
                <span className="row-key">{when}</span>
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
          >
            <div className="project-info">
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
            </div>

            <div className="project-media">
              <Carousel title={project.title} shots={project.shots} />
            </div>

            {project.id === "custom-eq" && (
              <div className="card project-full" data-reveal>
                <div className="eq-header">
                  <h3 className="card-title">{activePreset.name}</h3>
                  <div
                    className="eq-presets"
                    role="tablist"
                    aria-label="EQ presets"
                  >
                    {eqPresets.map((preset, i) => (
                      <button
                        key={preset.name}
                        type="button"
                        role="tab"
                        aria-selected={i === presetIndex}
                        className={`eq-preset${i === presetIndex ? " active" : ""}`}
                        onClick={() => setPresetIndex(i)}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="eq">
                  {activePreset.bands.map(([hz, db], i) => (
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

        <section className="card" data-reveal>
          <h2 className="card-title">Recent commits</h2>
          <ul className="rows">
            {commitsState === "ready" &&
              commits.map((commit, i) => (
                <li key={commit.id} className="row" style={{ "--i": i }}>
                  <span className="row-key commit-meta">
                    <span>{formatCommitDate(commit.date)}</span>
                    <span className="commit-repo">{commit.repo}</span>
                  </span>
                  <span className="row-value">
                    <a
                      className="commit-link"
                      href={commit.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {commit.message}
                    </a>
                  </span>
                </li>
              ))}
            {commitsState === "loading" && (
              <li className="row" style={{ "--i": 0 }}>
                <span className="row-key">GitHub</span>
                <span className="row-value">Loading recent commits…</span>
              </li>
            )}
            {commitsState === "error" && (
              <li className="row" style={{ "--i": 0 }}>
                <span className="row-key">GitHub</span>
                <span className="row-value">
                  <a
                    className="commit-link"
                    href="https://github.com/Pavel-4n"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View commit history on GitHub
                  </a>
                </span>
              </li>
            )}
          </ul>
        </section>

        <section id="devices" className="devices-section">
          <div className="card" data-reveal>
            <h2 className="section-title">
              <FlyText text="Devices" />
            </h2>
            <div className="section-meta">Collection · Test hardware</div>
          </div>

          <div className="devices-grid">
            {devices.map((device, i) => (
              <article
                key={device.name}
                className="card device-card"
                data-reveal
                style={{ "--i": i }}
              >
                <div
                  className={`device-photo${device.image ? " device-photo--img" : ""}`}
                  aria-hidden={!device.image}
                >
                  {device.image ? (
                    <img
                      src={`${import.meta.env.BASE_URL}${device.image}`}
                      alt={`${device.name} (${device.meta})`}
                      decoding="async"
                      loading="lazy"
                    />
                  ) : (
                    <span>Photo coming soon</span>
                  )}
                </div>
                <h3 className="device-name">{device.name}</h3>
                <div className="section-meta device-meta">{device.meta}</div>
                <ul className="rows">
                  {device.details.map(([key, value], j) => (
                    <li key={key} className="row" style={{ "--i": j }}>
                      <span className="row-key">{key}</span>
                      <span className="row-value">{value}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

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
    </>
  );
}
