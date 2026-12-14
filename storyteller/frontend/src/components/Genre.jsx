
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

// ---------------- GENRES ----------------

const GENRES = [
  {
    id: "fantasy",
    num: "01",
    name: "Fantasy",
    tag: "Ancient magic. Older debts.",
    color: "#a78bfa",
    glow: "167,139,250",
  },
  {
    id: "horror",
    num: "02",
    name: "Horror",
    tag: "It knows your name.",
    color: "#ff3fa4",
    glow: "255,63,164",
  },
  {
    id: "scifi",
    num: "03",
    name: "Sci-Fi",
    tag: "The signal came from inside.",
    color: "#2dd4bf",
    glow: "45,212,191",
  },
  {
    id: "mystery",
    num: "04",
    name: "Mystery",
    tag: "Everyone is lying. Start there.",
    color: "#fbbf24",
    glow: "251,191,36",
  },
];

// ---------------- SPIRAL GENERATOR ----------------

function createSpiral() {
  const paths = [];

  const count = 32;
  const turns = 7;
  const steps = 700;

  for (let i = 0; i < count; i++) {
    let d = "";

    for (let j = 0; j <= steps; j++) {
      const angle = (j / steps) * Math.PI * 2 * turns;

      const radius = 8 + angle * 9 + i * 7;

      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;

      d += `${j === 0 ? "M" : "L"}${x},${y} `;
    }

    paths.push(d);
  }

  return paths;
}

const SPIRAL_PATHS = createSpiral();

// ---------------- SPIRAL COMPONENT ----------------

function Spiral() {
  return (
    <svg
      className="dn-spiral"
      viewBox="-650 -650 1300 1300"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="dn-spiral-gradient"
          x1="-500"
          y1="-500"
          x2="500"
          y2="500"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ff3fa4" />
          <stop offset="35%" stopColor="#a78bfa" />
          <stop offset="65%" stopColor="#2dd4bf" />
          <stop offset="100%" stopColor="#fbbf24" />
        </linearGradient>
      </defs>

      <g className="dn-spiral-lines">
        {SPIRAL_PATHS.map((path, i) => (
          <path
            key={i}
            d={path}
            stroke="url(#dn-spiral-gradient)"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity={0.35 + (i % 4) * 0.08}
          />
        ))}
      </g>
    </svg>
  );
}

// ---------------- STARFIELD ----------------

function Starfield() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    let stars = [];
    let animationFrame;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars = Array.from({ length: 120 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.2 + 0.2,
        p: Math.random() * Math.PI * 2,
        s: Math.random() * 0.02 + 0.005,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      stars.forEach((star) => {
        star.p += star.s;

        ctx.globalAlpha =
          0.2 + Math.abs(Math.sin(star.p)) * 0.65;

        ctx.fillStyle = "#e9e3ff";

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalAlpha = 1;

      animationFrame = requestAnimationFrame(draw);
    };

    resize();
    draw();

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas className="dn-stars" ref={canvasRef} />;
}

// ---------------- MAIN PAGE ----------------

export default function GenresPage({
  onSelect,
  onSaved,
  onBack,
}) {
  const navigate = useNavigate();

  const handleSelect = (genre) => {
    if (onSelect) {
      onSelect(genre);
    } else {
      navigate(`/${genre}`);
    }
  };

  const handleSaved = () => {
    if (onSaved) {
      onSaved();
    } else {
      navigate("/saved");
    }
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate("/");
    }
  };

  return (
    <div className="dn-root">

      <style>{css}</style>

      {/* BACKGROUND EFFECTS */}

      <Starfield />

      <div className="dn-aurora" />

      <Spiral />

      {/* NAVIGATION */}

      <header className="dn-nav">
        <button
          className="dn-logo"
          onClick={handleBack}
          aria-label="Back to home"
        >
          Dark<span>Narratives</span>
        </button>

        <span className="dn-nav-label">
          A STORYTELLING EXPERIENCE
        </span>
      </header>

      {/* MAIN CONTENT */}

      <main className="dn-main">

        <div className="dn-heading">

          <p className="dn-eyebrow">
            <span className="dn-pulse-dot" />
            STEP 01 — PICK A WORLD
          </p>

          <h1 className="dn-title">
            Choose your <span>reality.</span>
          </h1>

          <p className="dn-sub">
            Every choice shapes the darkness ahead.
          </p>

        </div>

        {/* GENRE CARDS */}

        <div className="dn-grid">

          {GENRES.map((genre, index) => (

            <button
              key={genre.id}
              className="dn-card"
              style={{
                "--c": genre.color,
                "--g": genre.glow,
                "--delay": `${index * 120}ms`,
              }}
              onClick={() => handleSelect(genre.id)}
              aria-label={`Explore ${genre.name}`}
            >

              <span className="dn-num">
                {genre.num}
              </span>

              <span className="dn-name">
                {genre.name}
              </span>

              <span className="dn-tag">
                {genre.tag}
              </span>

              <span className="dn-arrow">
                ENTER <span>↗</span>
              </span>

            </button>

          ))}

        </div>

        {/* SAVED STORIES */}

        <button
          className="dn-saved"
          onClick={handleSaved}
        >
          <span>✧</span> SAVED STORIES
        </button>

        <p className="dn-foot">
          Free to begin. No sleep required.
        </p>

      </main>

    </div>
  );
}

// ---------------- CSS ----------------

const css = `

@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Space+Mono:wght@400;700&display=swap');

* {
  box-sizing: border-box;
}

/* ROOT */

.dn-root {
  --pink: #ff3fa4;
  --violet: #8b5cf6;
  --teal: #2dd4bf;
  --amber: #fbbf24;

  position: relative;
  min-height: 100vh;
  overflow: hidden;

  color: #f1ecff;

  background:
    radial-gradient(
      ellipse at 50% 40%,
      #12104a 0%,
      #070722 45%,
      #03030f 100%
    );

  font-family: 'Space Mono', monospace;
}

/* STARFIELD */

.dn-stars {
  position: absolute;
  inset: 0;

  width: 100%;
  height: 100%;

  pointer-events: none;
  z-index: 1;
}

/* CENTRAL AURORA */

.dn-aurora {
  position: absolute;

  left: 50%;
  top: 44%;

  width: 70vmin;
  height: 70vmin;

  transform: translate(-50%, -50%);

  background: radial-gradient(
    circle,
    rgba(255, 190, 70, 0.55) 0%,
    rgba(255, 63, 164, 0.35) 25%,
    rgba(139, 92, 246, 0.25) 48%,
    rgba(45, 212, 191, 0.12) 65%,
    transparent 75%
  );

  filter: blur(55px);

  animation: dnGlow 8s ease-in-out infinite alternate;

  pointer-events: none;
  z-index: 0;
}

@keyframes dnGlow {
  from {
    opacity: 0.65;
    scale: 0.9;
  }

  to {
    opacity: 1;
    scale: 1.12;
  }
}

/* ARCHIMEDEAN SPIRAL */

.dn-spiral {
  position: absolute;

  width: min(110vw, 1250px);
  height: min(110vw, 1250px);

  left: 50%;
  top: 50%;

  transform: translate(-50%, -50%);

  pointer-events: none;

  opacity: 0.48;
  z-index: 0;

  overflow: visible;
}

.dn-spiral-lines {
  transform-box: view-box;
  transform-origin: 0 0;

  animation: dnSpiralRotate 100s linear infinite;
}

@keyframes dnSpiralRotate {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

/* NAVIGATION */

.dn-nav {
  position: relative;
  z-index: 3;

  display: flex;
  align-items: center;
  justify-content: space-between;

  padding: 28px 48px;
}

.dn-logo {
  background: none;
  border: 0;

  cursor: pointer;

  color: #f1ecff;

  font: italic 500 26px 'Cormorant Garamond', serif;
}

.dn-logo span {
  color: var(--pink);
}

.dn-nav-label {
  font-size: 10px;
  letter-spacing: 0.2em;

  color: rgba(241, 236, 255, 0.45);
}

/* MAIN */

.dn-main {
  position: relative;
  z-index: 2;

  max-width: 1000px;

  margin: 0 auto;
  padding: 55px 24px 70px;

  display: flex;
  flex-direction: column;
  align-items: center;

  text-align: center;
}

/* HEADING */

.dn-heading {
  animation: dnEnter 1s ease both;
}

.dn-eyebrow {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;

  color: var(--teal);

  font-size: 11px;
  letter-spacing: 0.3em;
  text-transform: uppercase;

  margin: 0 0 22px;
}

.dn-pulse-dot {
  width: 7px;
  height: 7px;

  background: var(--teal);
  border-radius: 50%;

  box-shadow: 0 0 12px var(--teal);

  animation: dnDotPulse 2s infinite;
}

@keyframes dnDotPulse {
  50% {
    opacity: 0.35;
    box-shadow: 0 0 3px var(--teal);
  }
}

.dn-title {
  margin: 0;

  font:
    italic 400 clamp(48px, 8vw, 100px)/1
    'Cormorant Garamond', serif;

  color: #f1ecff;

  text-shadow: 0 0 40px rgba(139, 92, 246, 0.45);
}

.dn-title span {
  color: #e5b5e6;
}

.dn-sub {
  margin: 20px 0 48px;

  font:
    italic 400 clamp(18px, 2.4vw, 27px)
    'Cormorant Garamond', serif;

  color: rgba(241, 236, 255, 0.8);
}

/* GENRE GRID */

.dn-grid {
  display: grid;

  grid-template-columns: repeat(2, minmax(0, 1fr));

  gap: 20px;
  width: 100%;
}

/* GENRE CARDS */

.dn-card {
  position: relative;

  text-align: left;
  cursor: pointer;

  color: inherit;
  font: inherit;

  padding: 28px 30px 26px;
  min-height: 195px;

  border-radius: 22px;

  display: flex;
  flex-direction: column;
  align-items: flex-start;

  gap: 6px;

  background:
    linear-gradient(
      160deg,
      rgba(var(--g), 0.10),
      rgba(10, 10, 30, 0.78) 65%
    );

  border: 1px solid rgba(var(--g), 0.28);

  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);

  overflow: hidden;

  animation: dnEnter 0.8s ease both;
  animation-delay: var(--delay);

  transition:
    transform 0.35s ease,
    border-color 0.35s ease,
    box-shadow 0.35s ease,
    background 0.35s ease;
}

.dn-card::before {
  content: "";

  position: absolute;

  inset: auto -20% -60% -20%;
  height: 80%;

  background:
    radial-gradient(
      ellipse at center,
      rgba(var(--g), 0.35),
      transparent 70%
    );

  opacity: 0;

  transition: opacity 0.35s ease;
}

.dn-card:hover {
  transform: translateY(-7px);

  border-color: var(--c);

  box-shadow:
    0 18px 50px -12px rgba(var(--g), 0.45),
    0 0 0 1px rgba(var(--g), 0.2) inset;
}

.dn-card:hover::before {
  opacity: 1;
}

.dn-card:focus-visible {
  outline: 2px solid var(--c);
  outline-offset: 4px;
}

.dn-num {
  color: var(--c);

  font-size: 13px;
  letter-spacing: 0.2em;
}

.dn-name {
  margin-top: 14px;

  font:
    italic 500 44px/1
    'Cormorant Garamond', serif;

  color: #fff;
}

.dn-tag {
  font-size: 12px;
  letter-spacing: 0.04em;

  color: rgba(241, 236, 255, 0.7);

  margin-top: 4px;
}

.dn-arrow {
  margin-top: auto;
  padding-top: 18px;

  font-size: 12px;
  letter-spacing: 0.25em;

  color: var(--c);

  opacity: 0;
  transform: translateX(-8px);

  transition: all 0.35s ease;
}

.dn-card:hover .dn-arrow {
  opacity: 1;
  transform: translateX(0);
}

/* SAVED STORIES */

.dn-saved {
  margin-top: 44px;

  padding: 16px 34px;

  border-radius: 999px;

  cursor: pointer;

  background: rgba(255, 255, 255, 0.04);

  color: #f1ecff;

  font: 700 12px 'Space Mono', monospace;

  letter-spacing: 0.2em;

  border: 1px solid rgba(255, 255, 255, 0.22);

  transition: all 0.3s ease;
}

.dn-saved span {
  color: var(--pink);
  margin-right: 8px;
}

.dn-saved:hover {
  background: linear-gradient(
    90deg,
    var(--pink),
    var(--violet)
  );

  border-color: transparent;
  color: #0a0a1f;

  box-shadow: 0 0 40px rgba(255, 63, 164, 0.4);
}

.dn-saved:hover span {
  color: white;
}

/* FOOTER */

.dn-foot {
  margin: 22px 0 0;

  font-size: 11px;
  letter-spacing: 0.08em;

  color: rgba(241, 236, 255, 0.65);
}

/* ENTRANCE ANIMATION */

@keyframes dnEnter {
  from {
    opacity: 0;
    transform: translateY(22px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* TABLETS */

@media (max-width: 768px) {
  .dn-nav {
    padding: 24px;
  }

  .dn-main {
    padding-top: 50px;
  }

  .dn-grid {
    gap: 14px;
  }

  .dn-card {
    padding: 24px;
    min-height: 180px;
  }

  .dn-name {
    font-size: 38px;
  }

  .dn-spiral {
    width: 145vw;
    height: 145vw;
    opacity: 0.35;
  }
}

/* MOBILE */

@media (max-width: 640px) {
  .dn-root {
    min-height: 100svh;
  }

  .dn-nav {
    padding: 22px 20px;
  }

  .dn-logo {
    font-size: 23px;
  }

  .dn-nav-label {
    font-size: 8px;
  }

  .dn-main {
    padding: 45px 20px 50px;
  }

  .dn-eyebrow {
    font-size: 9px;
    letter-spacing: 0.2em;
  }

  .dn-title {
    font-size: clamp(46px, 12vw, 68px);
  }

  .dn-sub {
    margin: 18px 0 35px;
    font-size: 21px;
  }

  .dn-grid {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .dn-card {
    min-height: 165px;
    padding: 22px 25px;
  }

  .dn-name {
    font-size: 40px;
  }

  .dn-arrow {
    opacity: 1;
    transform: none;
  }

  .dn-saved {
    margin-top: 32px;
  }

  .dn-spiral {
    width: 180vw;
    height: 180vw;
    opacity: 0.28;
  }

  .dn-aurora {
    width: 90vw;
    height: 90vw;
  }

  .dn-foot {
    font-size: 10px;
  }
}

/* ACCESSIBILITY */

@media (prefers-reduced-motion: reduce) {
  .dn-spiral-lines,
  .dn-aurora,
  .dn-pulse-dot,
  .dn-card,
  .dn-heading {
    animation: none;
  }

  .dn-card,
  .dn-saved {
    transition: none;
  }
}

`;
