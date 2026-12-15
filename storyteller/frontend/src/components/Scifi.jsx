import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/react";

export default function Scifi({ onBack }) {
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
            genre: "Sci-Fi",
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
      setError("The transmission was interrupted. Please try again.");
    } finally {
      setLoading(false);
    }
  };


  const saveStory = async () => {
    if (saving) return;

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
          genre: "Sci-Fi",
          title: "A universe unexplored",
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
    setSaveMessage("");
  };

  const goBack = () => {
    if (onBack) onBack();
    else navigate("/genres");
  };

  return (
    <div className="scifi-page">
      <style>{scifiCSS}</style>

      <div className="scifi-background" />
      <div className="scifi-glow" />

      <div className="scifi-particles">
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

      <header className="scifi-nav">
        <button className="scifi-logo" onClick={goBack}>
          Dark<span>Narratives</span>
        </button>
        <span className="scifi-nav-label">
          WORLD 03 / SCI-FI
        </span>
      </header>

      {!story && !loading && (
        <main className="scifi-hero">
          <div className="scifi-symbol">⌬</div>

          <p className="scifi-eyebrow">
            TRANSMISSION FROM ANOTHER WORLD
          </p>

          <h1>
            Beyond <span>Reality</span>
          </h1>

          <p className="scifi-tagline">
            The future is only the beginning.
          </p>

          <p className="scifi-description">
            Distant galaxies. Artificial consciousness.
            Worlds beyond human understanding.
          </p>

          <button
            className="scifi-begin"
            onClick={() => generateStory()}
          >
            <span>Initiate transmission</span>
            <span className="scifi-button-arrow">↗</span>
          </button>

          <button className="scifi-back" onClick={goBack}>
            ← Back to worlds
          </button>

          <div className="scifi-divider">
            <span />
            ⌬
            <span />
          </div>

          <div className="scifi-details">
            
          </div>
        </main>
      )}

      {loading && (
        <div className="scifi-loading">
          <div className="scifi-loader">⌬</div>
          <h2>
            Establishing <span>connection...</span>
          </h2>
          <p>A new universe is being generated.</p>
        </div>
      )}

      {story && !loading && (
        <main className="scifi-story">
          <p className="scifi-story-label">
            TRANSMISSION · CHAPTER {turnCount}
          </p>

          <h1 className="scifi-story-title">
            A universe <span>unexplored.</span>
          </h1>

          <div className="scifi-story-content">{story}</div>

          {error && <p className="scifi-error">{error}</p>}

          {choices.length > 0 && !finished && (
            <section className="scifi-choices">
              <p className="scifi-choice-heading">
                SELECT YOUR NEXT ACTION
              </p>

              <div className="scifi-choice-list">
                {choices.map((choice, index) => (
                  <button
                    key={index}
                    className="scifi-choice"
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
            <div className="scifi-ending">
              <p>⌬ TRANSMISSION COMPLETE ⌬</p>
              <h2>Every universe has another story.</h2>
              <button
                className="scifi-begin"
                onClick={saveStory}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save to my archive ✧"}
              </button>

              {saveMessage && (
                <p className="scifi-error">{saveMessage}</p>
              )}

              <button
                className="scifi-back"
                onClick={restartStory}
              >
                Start another mission ↗
              </button>
            </div>
          )}

          <button className="scifi-back" onClick={goBack}>
            ← Return to worlds
          </button>
        </main>
      )}

      {error && !story && !loading && (
        <div className="scifi-error-box">
          <p>{error}</p>
          <button onClick={() => generateStory()}>Try again</button>
        </div>
      )}

      <footer className="scifi-footer">
        DARK NARRATIVES · BEYOND THE LIMITS OF IMAGINATION
      </footer>
    </div>
  );
}

const scifiCSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Space+Mono:wght@400;700&display=swap');

* { box-sizing: border-box; }

.scifi-page {
  --cyan: #64e9f2;
  --blue: #8bbaff;
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  color: #e9fcff;
  background: radial-gradient(ellipse at 50% 35%, #102d3c 0%, #091722 45%, #04090f 100%);
  font-family: 'Space Mono', monospace;
}

.scifi-background {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 50% 45%, rgba(100,233,242,.12), transparent 65%);
  pointer-events: none;
}

.scifi-glow {
  position: absolute;
  width: 600px;
  height: 600px;
  left: 50%;
  top: 42%;
  transform: translate(-50%,-50%);
  background: radial-gradient(circle, rgba(100,233,242,.2), rgba(75,145,255,.08) 40%, transparent 70%);
  filter: blur(65px);
  animation: scifiGlow 8s ease-in-out infinite alternate;
  pointer-events: none;
}

@keyframes scifiGlow {
  to { opacity: 1; transform: translate(-50%,-50%) scale(1.15); }
}

.scifi-particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.scifi-particles span {
  position: absolute;
  left: calc((var(--i) * 37) % 100 * 1%);
  top: calc((var(--i) * 19) % 100 * 1%);
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--cyan);
  box-shadow: 0 0 12px var(--cyan);
  opacity: 0;
  animation: scifiFloat var(--duration) ease-in-out var(--delay) infinite;
}

@keyframes scifiFloat {
  50% { opacity: .8; transform: translateY(-35px); }
}

.scifi-nav {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28px 48px;
}

.scifi-logo {
  background: none;
  border: none;
  color: #e9fcff;
  font: italic 500 26px 'Cormorant Garamond',serif;
  cursor: pointer;
}

.scifi-logo span { color: var(--cyan); }

.scifi-nav-label {
  font-size: 10px;
  letter-spacing: .2em;
  color: rgba(233,252,255,.45);
}

.scifi-hero {
  position: relative;
  z-index: 2;
  min-height: calc(100vh - 110px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 35px 24px 80px;
  text-align: center;
  animation: scifiEnter 1s ease both;
}

@keyframes scifiEnter {
  from { opacity: 0; transform: translateY(25px); }
  to { opacity: 1; transform: translateY(0); }
}

.scifi-symbol {
  font-size: 65px;
  color: var(--cyan);
  text-shadow: 0 0 25px rgba(100,233,242,.7);
  animation: scifiFloatIcon 5s ease-in-out infinite;
}

@keyframes scifiFloatIcon {
  50% { transform: translateY(-10px) rotate(12deg); }
}

.scifi-eyebrow {
  margin: 18px 0 20px;
  color: var(--cyan);
  font-size: 10px;
  letter-spacing: .35em;
}

.scifi-hero h1 {
  margin: 0;
  font: 400 clamp(65px,10vw,112px)/1 'Cormorant Garamond',serif;
}

.scifi-hero h1 span {
  color: var(--cyan);
  font-style: italic;
}

.scifi-tagline {
  margin: 24px 0 10px;
  font: italic 400 clamp(21px,3vw,29px) 'Cormorant Garamond',serif;
}

.scifi-description {
  margin: 8px 0 38px;
  color: rgba(233,252,255,.6);
  font-size: 11px;
  letter-spacing: .08em;
  line-height: 2;
}

.scifi-begin {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 22px;
  padding: 17px 30px;
  border: 1px solid rgba(255,255,255,.2);
  border-radius: 999px;
  background: linear-gradient(110deg,#5ad9e8,#9acbff);
  color: #071820;
  font: 700 11px 'Space Mono',monospace;
  letter-spacing: .12em;
  text-transform: uppercase;
  cursor: pointer;
  box-shadow: 0 0 35px rgba(100,233,242,.25);
  transition: all .35s ease;
}

.scifi-begin:hover {
  transform: translateY(-4px);
  box-shadow: 0 0 45px rgba(100,233,242,.5);
}

.scifi-button-arrow { font-size: 17px; }

.scifi-back {
  margin-top: 22px;
  background: transparent;
  border: none;
  color: rgba(233,252,255,.6);
  font: 11px 'Space Mono',monospace;
  cursor: pointer;
}

.scifi-back:hover { color: var(--cyan); }

.scifi-divider {
  display: flex;
  align-items: center;
  gap: 18px;
  margin: 55px 0 30px;
  color: var(--cyan);
}

.scifi-divider span {
  width: 80px;
  height: 1px;
  background: linear-gradient(90deg,transparent,var(--cyan));
}

.scifi-divider span:last-child { transform: rotate(180deg); }

.scifi-details {
  display: flex;
  justify-content: center;
  gap: 65px;
}

.scifi-details div { text-align: center; }
.scifi-details span { color: var(--cyan); font-size: 11px; letter-spacing: .2em; }
.scifi-details p { color: rgba(233,252,255,.6); font: italic 20px 'Cormorant Garamond',serif; }

.scifi-loading {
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

.scifi-loader {
  font-size: 65px;
  color: var(--cyan);
  animation: scifiSpin 4s linear infinite;
}

@keyframes scifiSpin { to { transform: rotate(360deg); } }

.scifi-loading h2 { font: italic 40px 'Cormorant Garamond',serif; }
.scifi-loading h2 span { color: var(--cyan); }
.scifi-loading p { font-size: 11px; color: #9dbbc6; }

.scifi-story {
  position: relative;
  z-index: 2;
  max-width: 850px;
  margin: 50px auto 100px;
  padding: 35px 28px;
  animation: scifiEnter .8s ease both;
}

.scifi-story-label {
  color: var(--cyan);
  font-size: 10px;
  letter-spacing: .3em;
}

.scifi-story-title {
  font: italic 400 55px 'Cormorant Garamond',serif;
  margin: 18px 0 35px;
}

.scifi-story-title span { color: var(--cyan); }

.scifi-story-content {
  white-space: pre-wrap;
  color: rgba(233,252,255,.88);
  font: 21px/1.9 'Cormorant Garamond',serif;
  padding: 30px 0;
  border-top: 1px solid rgba(100,233,242,.2);
  border-bottom: 1px solid rgba(100,233,242,.2);
}

.scifi-choices { margin-top: 45px; }
.scifi-choice-heading { color: var(--cyan); font-size: 10px; letter-spacing: .25em; margin-bottom: 22px; }
.scifi-choice-list { display: flex; flex-direction: column; gap: 13px; }

.scifi-choice {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px;
  width: 100%;
  background: rgba(100,233,242,.06);
  border: 1px solid rgba(100,233,242,.2);
  border-radius: 12px;
  color: #e9fcff;
  text-align: left;
  font: 15px 'Cormorant Garamond',serif;
  cursor: pointer;
  transition: all .3s ease;
}

.scifi-choice > span:first-child { color: var(--cyan); font: 11px 'Space Mono',monospace; }
.scifi-choice:hover:not(:disabled) { background: rgba(100,233,242,.15); border-color: var(--cyan); transform: translateX(5px); }
.scifi-choice:disabled { opacity: .5; cursor: wait; }
.choice-arrow { margin-left: auto; color: var(--cyan); }

.scifi-ending { text-align: center; margin-top: 45px; }
.scifi-ending > p { color: var(--cyan); letter-spacing: .3em; font-size: 11px; }
.scifi-ending h2 { font: italic 30px 'Cormorant Garamond',serif; }

.scifi-error,.scifi-error-box { color: #ffaaaa; font-size: 12px; }
.scifi-error-box { position: relative; z-index: 3; text-align: center; }
.scifi-error-box button { cursor: pointer; }

.scifi-footer {
  position: relative;
  z-index: 2;
  padding: 22px;
  text-align: center;
  font-size: 9px;
  letter-spacing: .25em;
  color: rgba(233,252,255,.3);
  border-top: 1px solid rgba(255,255,255,.06);
}

@media (max-width:640px) {
  .scifi-nav { padding: 22px 18px; }
  .scifi-logo { font-size: 22px; }
  .scifi-nav-label { font-size: 8px; }
  .scifi-hero { min-height: calc(100svh - 80px); padding: 40px 20px; }
  .scifi-hero h1 { font-size: 65px; }
  .scifi-tagline { font-size: 23px; }
  .scifi-description { font-size: 10px; max-width: 300px; }
  .scifi-details { gap: 18px; }
  .scifi-details p { font-size: 15px; }
  .scifi-divider { margin: 35px 0 20px; }
  .scifi-story { padding: 30px 20px; }
  .scifi-story-title { font-size: 42px; }
  .scifi-story-content { font-size: 19px; }
}

@media (prefers-reduced-motion: reduce) {
  .scifi-glow,.scifi-particles span,.scifi-symbol,.scifi-loader { animation: none; }
}
`;
