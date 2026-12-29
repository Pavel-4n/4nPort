import { useState, useEffect } from "react";
import "@zakisheriff/liquid-glass/styles.css";
import {
  LiquidGlassFilter,
  GlassButton,
  GlassSwitch,
  GlassSelect,
} from "@zakisheriff/liquid-glass";

const projects = [
  {
    id: "custom-eq",
    num: "01",
    title: "Custom EQ",
    meta: "iPod nano 7th Gen · NanoApps · Audio DSP",
    body: [
      "A 5-band live biquad peaking filter equalizer built for the iPod nano 7th generation, bringing tailored bass-boost profiles directly to the NanoApps ecosystem.",
      "Designed around clean, low-overhead audio processing so it runs smoothly on legacy Apple hardware without sacrificing battery life or responsiveness.",
    ],
    url: "https://github.com/Pavel-4n/ipodnano7-customEQ",
    cta: "View on GitHub",
  },
  {
    id: "folio-7",
    num: "02",
    title: "Folio 7 English",
    meta: "iPod nano 7th Gen · Translation Fork · ABI2",
    body: [
      "An unofficial English translation fork of the Folio 7 reader (nano7-reader), packaged with ready-to-install ABI2 builds for the iPod nano 7th generation.",
      "Includes localized menus and interface labels to make reading on the nano 7th gen accessible outside the original language release.",
    ],
    url: "https://github.com/Pavel-4n/nano7-reader-English",
    cta: "View on GitHub",
  },
];

const navItems = [
  { id: "top", label: "Overview" },
  { id: "custom-eq", label: "Custom EQ" },
  { id: "folio-7", label: "Folio 7" },
];

const selectOptions = [
  "Explore Projects",
  "01 · Custom EQ",
  "02 · Folio 7 English",
  "GitHub Profile",
];

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [activeId, setActiveId] = useState("top");
  const [selectedProject, setSelectedProject] = useState("Explore Projects");

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      darkMode ? "dark" : "light",
    );
  }, [darkMode]);

  // Progressive scroll blur driven by a CSS variable (zero React re-renders)
  useEffect(() => {
    const updateScroll = () => {
      const progress = Math.min(window.scrollY / 420, 1);
      document.documentElement.style.setProperty(
        "--scroll-progress",
        progress.toFixed(3),
      );
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  const scrollToSection = (id) => {
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleSelectChange = (value) => {
    setSelectedProject(value);
    if (value === "01 · Custom EQ") {
      scrollToSection("custom-eq");
    } else if (value === "02 · Folio 7 English") {
      scrollToSection("folio-7");
    } else if (value === "GitHub Profile") {
      window.open(
        "https://github.com/Pavel-4n",
        "_blank",
        "noopener,noreferrer",
      );
      setSelectedProject("Explore Projects");
    }
  };

  return (
    <LiquidGlassFilter>
      {/* Pure CSS animated mesh background + progressive scroll blur layer */}
      <div className="bg-canvas" aria-hidden="true">
        <div className="bg-mesh" />
        <div className="bg-blur-layer" />
      </div>

      {/* Blurred Glass Navbar */}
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
                  {item.label}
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
              <span className="switch-icon" aria-hidden="true">
                ☀
              </span>
              <GlassSwitch
                checked={darkMode}
                onChange={setDarkMode}
                aria-label="Toggle dark mode"
              />
              <span className="switch-icon" aria-hidden="true">
                ☾
              </span>
            </div>
          </div>
        </div>
      </nav>

      <main id="top" className="container">
        <header className="hero">
          <div className="hero-eyebrow">iPod nano 7th Gen · 2012</div>
          <h1>Legacy Code</h1>
          <p className="hero-sub">
            Homebrew tools, audio DSP, and open-source software for devices
            Apple no longer updates.
          </p>

          <div className="select-wrap">
            <GlassSelect
              aria-label="Projects"
              options={selectOptions}
              value={selectedProject}
              onChange={handleSelectChange}
            />
          </div>

          <div className="scroll-cue">Scroll</div>
        </header>

        {projects.map((project) => (
          <section key={project.id} id={project.id} className="section">
            <div className="section-header">
              <h2 className="section-title">{project.title}</h2>
            </div>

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
                target="_blank"
                rel="noopener noreferrer"
              >
                {project.cta}
              </GlassButton>
            </div>
          </section>
        ))}

        <footer className="footer">
          <span>© 2026 Pavel-4n</span>
          <a
            href="https://github.com/Pavel-4n"
            target="_blank"
            rel="noopener noreferrer"
          >
            github.com/Pavel-4n
          </a>
        </footer>
      </main>
    </LiquidGlassFilter>
  );
}
