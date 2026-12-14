import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import UserMenu from "./UserMenu.jsx";
import "../Discover.css";

const TAGLINES = [
  "Every story begins in the dark.",
  "Write what you can't quite name.",
  "Your nightmares, fully narrated.",
  "Where the machine dreams in your voice.",
  "You whisper, we write.",
];

const FEATURES = [
  {
    no: "01",
    title: "Seed the dream",
    text: "Give us a genre.",
  },
  {
    no: "02",
    title: "Let it unfold",
    text: "The story grows chapter by chapter, shaped by an AI that never sleeps.",
  },
  {
    no: "03",
    title: "Save if you dare",
    text: "Save your favorite stories and revisit them anytime.",
  },
];

// Builds an Archimedean spiral as an SVG path (centered on 0,0)
function spiralPath(turns = 7, maxR = 480, step = 0.08) {
  const end = turns * Math.PI * 2;
  const k = maxR / end;
  let d = "M 0 0";
  for (let t = step; t <= end; t += step) {
    const r = k * t;
    d += ` L ${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`;
  }
  return d;
}

const SPIRAL = spiralPath();

  export default function DarkNarrative() {
  const [i, setI] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % TAGLINES.length), 3400);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="dn">
      {/* SVG filter used to warp the portal */}
      <svg width="0" height="0" aria-hidden="true" className="dn__defs">
        <filter id="dn-warp">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.04" numOctaves="2" seed="7">
            <animate
              attributeName="baseFrequency"
              dur="18s"
              values="0.008 0.04;0.015 0.02;0.008 0.04"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale="28" />
        </filter>
      </svg>

      {/* background layers */}
      <div className="dn__stars" />

      {/* cosmic orbit scene */}
      <svg className="dn__cosmos" viewBox="-500 -500 1000 1000" aria-hidden="true">
        <defs>
          <radialGradient id="dn-core">
            <stop offset="0%" stopColor="#fff6c9" />
            <stop offset="25%" stopColor="#ffd24a" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#ff3d9a" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#8a5cff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="dn-iri" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3ad1c9" />
            <stop offset="35%" stopColor="#8a5cff" />
            <stop offset="65%" stopColor="#ff3d9a" />
            <stop offset="100%" stopColor="#ffd24a" />
          </linearGradient>
        </defs>

        

        

        {/* thick iridescent folds */}
        

        
        
      </svg>
      <div className="dn__portal" />

      {/* moving spiral */}
      <svg className="dn__spiral" viewBox="-500 -500 1000 1000" aria-hidden="true">
        <defs>
          <linearGradient id="dn-arm-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff3d9a" />
            <stop offset="100%" stopColor="#8a5cff" />
          </linearGradient>
          <linearGradient id="dn-arm-b" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3ad1c9" />
            <stop offset="100%" stopColor="#ffd24a" />
          </linearGradient>
        </defs>
        <path className="arm arm--a" d={SPIRAL} stroke="url(#dn-arm-a)" />
        <path className="arm arm--b" d={SPIRAL} stroke="url(#dn-arm-b)" transform="rotate(120)" />
        <path className="arm arm--a" d={SPIRAL} stroke="url(#dn-arm-a)" transform="rotate(240)" />
      </svg>
      <div className="dn__vignette" />
      <div className="dn__scan" />

      {/* nav */}
      <header className="dn__nav">
        <a className="dn__logo" href="/">
          Dark<span>Narratives</span>
        </a>
        
<header className="dn__nav">

      <nav className="dn__navlinks">
        <a href="#how">How it works</a>
        <UserMenu />
      </nav>
</header>

      </header>

      {/* hero */}
      <main className="dn__hero">
        <p className="dn__eyebrow">AI storytelling, after dark</p>

        <h1 className="glitch" data-text="Dark Narrative">
          Dark Narratives
        </h1>

        <p key={i} className="dn__tagline">
          {TAGLINES[i]}
        </p>

        <div className="dn__cta">

        <button
          className="btn btn--primary"
          onClick={() => navigate("/genres")}
        >
          Start creating
        </button>
      </div>

        <p className="dn__fine">Free to begin. No sleep required.</p>
      </main>

      {/* features */}
      <section className="dn__features" id="how">
        {FEATURES.map((f) => (
          <article className="card" key={f.no}>
            <span className="card__no">{f.no}</span>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </article>
        ))}
      </section>

      <footer className="dn__footer">
        <span>© {new Date().getFullYear()} Dark Narratives</span>
        <span>Stories written between the signal and the noise.</span>
      </footer>
    </div>
  );
}