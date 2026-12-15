import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/react";

export default function Horror({ onBack }) {
  const navigate = useNavigate();
  const { isSignedIn, getToken } = useAuth();
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [story, setStory] = useState("");
  const [choices, setChoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [turnCount, setTurnCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const generateStory = async (choice = "") => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "https://dark-narratives.onrender.com/generate-story",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            genre: "Horror",
            choice: choice,
          }),
        }
      );

      if (!response.ok) throw new Error("Unable to generate your story.");

      const data = await response.json();

      if (!data.story) {
        throw new Error("The storyteller returned an empty response.");
      }

      setStory((prev) =>
        prev ? prev + "\n\n" + data.story : data.story
      );

      const nextTurn = turnCount + 1;
      setTurnCount(nextTurn);

      if (nextTurn >= 5 || !data.choices?.length) {
        setFinished(true);
        setChoices([]);
      } else {
        setChoices(data.choices || []);
      }
    } catch (err) {
      console.error(err);
      setError("Something is lurking in the shadows. Please try again.");
    } finally {
      setLoading(false);
    }
  };
   const saveStory = async () => {
    if (!isSignedIn) {
      navigate("/sign-in");
      return;
    }

    if (!story.trim()) return;

    setSaving(true);
    setSaveMessage("");

    try {
      const token = await getToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(`https://dark-narratives.onrender.com/generate-stories`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          genre: "Horror",
          title: "There is no escape",
          content: story,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to save your story.");
      }

      setSaveMessage("Story saved to your archive ✧");
    } catch (err) {
      console.error(err);
      setSaveMessage(err.message || "Couldn't save your story.");
    } finally {
      setSaving(false);
    }
  }; 

  const restartStory = () => {
    setStory("");
    setChoices([]);
    setTurnCount(0);
    setFinished(false);
    setError("");
  };

  const goBack = () => {
    if (onBack) onBack();
    else navigate("/genres");
  };

  return (
    <div className="horror-page">
      <style>{horrorCSS}</style>

      <div className="horror-background" />
      <div className="horror-glow" />

      <div className="horror-particles">
        {Array.from({ length: 35 }).map((_, i) => (
          <span
            key={i}
            style={{
              "--i": i,
              "--delay": `${Math.random() * 8}s`,
              "--duration": `${5 + Math.random() * 8}s`,
            }}
          />
        ))}
      </div>

      <header className="horror-nav">
        <button className="horror-logo" onClick={goBack}>
          Dark<span>Narratives</span>
        </button>
        <span className="horror-nav-label">
          WORLD 04 / HORROR
        </span>
      </header>

      {!story && !loading && (
        <main className="horror-hero">
          <div className="horror-symbol">☠</div>

          <p className="horror-eyebrow">
            ENTER THE WORLD OF FEAR
          </p>

          <h1>
            The <span>Unseen</span>
          </h1>

          <p className="horror-tagline">
            Some nightmares never let you wake up.
          </p>

          <p className="horror-description">
            Whispers in the dark. Things that watch.
            Secrets that should have stayed buried.
          </p>

          <button
            className="horror-begin"
            onClick={() => generateStory()}
          >
            <span>Enter if you dare</span>
            <span className="horror-button-arrow">↗</span>
          </button>

          <button className="horror-back" onClick={goBack}>
            ← Back to worlds
          </button>

          <div className="horror-divider">
            <span />
            ✕
            <span />
          </div>

          <div className="horror-details">
            <div>
              <span>01</span>
              <p>Hear the whispers</p>
            </div>
            <div>
              <span>02</span>
              <p>Face the unknown</p>
            </div>
            <div>
              <span>03</span>
              <p>Survive the night</p>
            </div>
          </div>
        </main>
      )}

      {loading && (
        <div className="horror-loading">
          <div className="horror-loader">☠</div>
          <h2>
            Something is <span>waking up...</span>
          </h2>
          <p>Don't look behind you.</p>
        </div>
      )}

      {story && !loading && (
        <main className="horror-story">
          <p className="horror-story-label">
            NIGHTMARE · CHAPTER {turnCount}
          </p>

          <h1 className="horror-story-title">
            There is <span>no escape.</span>
          </h1>

          <div className="horror-story-content">{story}</div>

          {error && <p className="horror-error">{error}</p>}

          {choices.length > 0 && !finished && (
            <section className="horror-choices">
              <p className="horror-choice-heading">
                WHAT WILL YOU DO?
              </p>

              <div className="horror-choice-list">
                {choices.map((choice, index) => (
                  <button
                    key={index}
                    className="horror-choice"
                    onClick={() => generateStory(choice)}
                    disabled={loading}
                  >
                    <span>0{index + 1}</span>
                    {choice}
                    <span className="choice-arrow">↗</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {finished && (
  <div className="horror-ending">
    <p>✕ THE END ✕</p>
    <h2>You survived. This time.</h2>

    <button
      className="horror-begin"
      onClick={saveStory}
      disabled={saving}
    >
      {saving ? "Saving..." : "Save to my archive ✧"}
    </button>

    {saveMessage && (
      <p className="horror-error">{saveMessage}</p>
    )}

    <button
      className="horror-back"
      onClick={restartStory}
    >
      Enter the darkness again ↗
    </button>
  </div>
)}

          <button className="horror-back" onClick={goBack}>
            ← Return to worlds
          </button>
        </main>
      )}

      {error && !story && !loading && (
        <div className="horror-error-box">
          <p>{error}</p>
          <button onClick={() => generateStory()}>Try again</button>
        </div>
      )}

      <footer className="horror-footer">
        DARK NARRATIVES · SOME STORIES SHOULD NEVER BE TOLD
      </footer>
    </div>
  );
}

const horrorCSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Space+Mono:wght@400;700&display=swap');

* { box-sizing: border-box; }

.horror-page {
  --red: #e34c55;
  --blood: #a82b35;
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  color: #f9eded;
  background: radial-gradient(ellipse at 50% 35%, #351015 0%, #18080c 45%, #070406 100%);
  font-family: 'Space Mono', monospace;
}

.horror-background {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 50% 45%, rgba(227,76,85,.13), transparent 65%),
    linear-gradient(135deg, rgba(100,10,20,.12), transparent 60%);
  pointer-events: none;
}

.horror-glow {
  position: absolute;
  width: 600px;
  height: 600px;
  left: 50%;
  top: 42%;
  transform: translate(-50%,-50%);
  background: radial-gradient(circle, rgba(227,76,85,.22), rgba(168,43,53,.1) 40%, transparent 70%);
  filter: blur(65px);
  animation: horrorGlow 8s ease-in-out infinite alternate;
  pointer-events: none;
}

@keyframes horrorGlow {
  to { opacity: 1; transform: translate(-50%,-50%) scale(1.15); }
}

.horror-particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.horror-particles span {
  position: absolute;
  left: calc((var(--i) * 37) % 100 * 1%);
  top: calc((var(--i) * 19) % 100 * 1%);
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--red);
  box-shadow: 0 0 12px var(--red);
  opacity: 0;
  animation: horrorFloat var(--duration) ease-in-out var(--delay) infinite;
}

@keyframes horrorFloat {
  0%,100% { opacity: 0; transform: translateY(20px); }
  50% { opacity: .8; transform: translateY(-35px); }
}

.horror-nav {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28px 48px;
}

.horror-logo {
  background: none;
  border: none;
  color: #f9eded;
  font: italic 500 26px 'Cormorant Garamond',serif;
  cursor: pointer;
}

.horror-logo span { color: var(--red); }

.horror-nav-label {
  font-size: 10px;
  letter-spacing: .2em;
  color: rgba(249,237,237,.45);
}

.horror-hero {
  position: relative;
  z-index: 2;
  min-height: calc(100vh - 110px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 35px 24px 80px;
  text-align: center;
  animation: horrorEnter 1s ease both;
}

@keyframes horrorEnter {
  from { opacity: 0; transform: translateY(25px); }
  to { opacity: 1; transform: translateY(0); }
}

.horror-symbol {
  font-size: 55px;
  color: var(--red);
  text-shadow: 0 0 20px rgba(227,76,85,.7), 0 0 50px rgba(168,43,53,.5);
  animation: horrorFloatIcon 5s ease-in-out infinite;
}

@keyframes horrorFloatIcon {
  50% { transform: translateY(-10px) rotate(8deg); }
}

.horror-eyebrow {
  margin: 18px 0 20px;
  color: var(--red);
  font-size: 10px;
  letter-spacing: .35em;
}

.horror-hero h1 {
  margin: 0;
  font: 400 clamp(65px,10vw,112px)/1 'Cormorant Garamond',serif;
  text-shadow: 0 0 50px rgba(227,76,85,.2);
}

.horror-hero h1 span {
  color: var(--red);
  font-style: italic;
}

.horror-tagline {
  margin: 24px 0 10px;
  font: italic 400 clamp(21px,3vw,29px) 'Cormorant Garamond',serif;
  color: #f4d5d7;
}

.horror-description {
  margin: 8px 0 38px;
  color: rgba(249,237,237,.6);
  font-size: 11px;
  letter-spacing: .08em;
  line-height: 2;
}

.horror-begin {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 22px;
  padding: 17px 30px;
  border: 1px solid rgba(255,255,255,.2);
  border-radius: 999px;
  background: linear-gradient(110deg,#a82b35,#e34c55);
  color: #fff0f0;
  font: 700 11px 'Space Mono',monospace;
  letter-spacing: .12em;
  text-transform: uppercase;
  cursor: pointer;
  box-shadow: 0 0 35px rgba(227,76,85,.25);
  transition: all .35s ease;
}

.horror-begin:hover {
  transform: translateY(-4px);
  box-shadow: 0 0 25px rgba(227,76,85,.55), 0 0 65px rgba(168,43,53,.3);
}

.horror-button-arrow { font-size: 17px; }

.horror-back {
  margin-top: 22px;
  background: transparent;
  border: none;
  color: rgba(249,237,237,.6);
  font: 11px 'Space Mono',monospace;
  cursor: pointer;
  transition: color .3s ease;
}

.horror-back:hover { color: var(--red); }

.horror-divider {
  display: flex;
  align-items: center;
  gap: 18px;
  margin: 55px 0 30px;
  color: var(--red);
  opacity: .75;
}

.horror-divider span {
  width: 80px;
  height: 1px;
  background: linear-gradient(90deg,transparent,var(--red));
}

.horror-divider span:last-child { transform: rotate(180deg); }

.horror-details {
  display: flex;
  justify-content: center;
  gap: 65px;
}

.horror-details div { text-align: center; }
.horror-details span { color: var(--red); font-size: 11px; letter-spacing: .2em; }
.horror-details p { color: rgba(249,237,237,.6); font: italic 20px 'Cormorant Garamond',serif; }

.horror-loading {
  position: relative;
  z-index: 2;
  min-height: 75vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 30px;
}

.horror-loader {
  font-size: 65px;
  color: var(--red);
  animation: horrorPulse 2s ease-in-out infinite;
}

@keyframes horrorPulse {
  50% { opacity: .5; transform: scale(1.15); }
}

.horror-loading h2 { font: italic 40px 'Cormorant Garamond',serif; }
.horror-loading h2 span { color: var(--red); }
.horror-loading p { font-size: 11px; color: #b99da0; }

.horror-story {
  position: relative;
  z-index: 2;
  max-width: 850px;
  margin: 50px auto 100px;
  padding: 35px 28px;
  animation: horrorEnter .8s ease both;
}

.horror-story-label {
  color: var(--red);
  font-size: 10px;
  letter-spacing: .3em;
}

.horror-story-title {
  font: italic 400 55px 'Cormorant Garamond',serif;
  margin: 18px 0 35px;
}

.horror-story-title span { color: var(--red); }

.horror-story-content {
  white-space: pre-wrap;
  color: rgba(249,237,237,.88);
  font: 21px/1.9 'Cormorant Garamond',serif;
  padding: 30px 0;
  border-top: 1px solid rgba(227,76,85,.2);
  border-bottom: 1px solid rgba(227,76,85,.2);
}

.horror-choices { margin-top: 45px; }
.horror-choice-heading { color: var(--red); font-size: 10px; letter-spacing: .25em; margin-bottom: 22px; }
.horror-choice-list { display: flex; flex-direction: column; gap: 13px; }

.horror-choice {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px;
  width: 100%;
  background: rgba(227,76,85,.06);
  border: 1px solid rgba(227,76,85,.2);
  border-radius: 12px;
  color: #f9eded;
  text-align: left;
  font: 15px 'Cormorant Garamond',serif;
  cursor: pointer;
  transition: all .3s ease;
}

.horror-choice > span:first-child { color: var(--red); font: 11px 'Space Mono',monospace; }
.horror-choice:hover:not(:disabled) { background: rgba(227,76,85,.15); border-color: var(--red); transform: translateX(5px); }
.horror-choice:disabled { opacity: .5; cursor: wait; }
.choice-arrow { margin-left: auto; color: var(--red); }

.horror-ending { text-align: center; margin-top: 45px; }
.horror-ending > p { color: var(--red); letter-spacing: .3em; font-size: 11px; }
.horror-ending h2 { font: italic 30px 'Cormorant Garamond',serif; }

.horror-error,.horror-error-box { color: #ff9aab; font-size: 12px; }
.horror-error-box { position: relative; z-index: 3; text-align: center; }
.horror-error-box button { cursor: pointer; }

.horror-footer {
  position: relative;
  z-index: 2;
  padding: 22px;
  text-align: center;
  font-size: 9px;
  letter-spacing: .25em;
  color: rgba(249,237,237,.3);
  border-top: 1px solid rgba(255,255,255,.06);
}

@media (max-width:640px) {
  .horror-nav { padding: 22px 18px; }
  .horror-logo { font-size: 22px; }
  .horror-nav-label { font-size: 8px; }
  .horror-hero { min-height: calc(100svh - 80px); padding: 40px 20px; }
  .horror-hero h1 { font-size: 65px; }
  .horror-tagline { font-size: 23px; }
  .horror-description { font-size: 10px; max-width: 300px; }
  .horror-details { gap: 18px; }
  .horror-details p { font-size: 15px; }
  .horror-divider { margin: 35px 0 20px; }
  .horror-story { padding: 30px 20px; }
  .horror-story-title { font-size: 42px; }
  .horror-story-content { font-size: 19px; }
}

@media (prefers-reduced-motion: reduce) {
  .horror-glow,.horror-particles span,.horror-symbol,.horror-loader { animation: none; }
}
`;
