import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/react";
export default function Mystery({ onBack }) {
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
            genre: "Mystery",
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
      setError("The clues have disappeared. Please try again.");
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
          genre: "Mystery",
          title: "Nothing is as it seems",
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
    <div className="mystery-page">
      <style>{mysteryCSS}</style>

      <div className="mystery-background" />
      <div className="mystery-glow" />

      <div className="mystery-particles">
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

      <header className="mystery-nav">
        <button className="mystery-logo" onClick={goBack}>
          Dark<span>Narratives</span>
        </button>
        <span className="mystery-nav-label">
          WORLD 02 / MYSTERY
        </span>
      </header>

      {!story && !loading && (
        <main className="mystery-hero">
          <div className="mystery-symbol">⌕</div>

          <p className="mystery-eyebrow">
            EVERY SECRET HAS A STORY
          </p>

          <h1>
            The <span>Unknown</span>
          </h1>

          <p className="mystery-tagline">
            Every answer hides another question.
          </p>

          <p className="mystery-description">
            Forgotten evidence. Unsolved cases.
            Truth buried beneath a thousand lies.
          </p>

          <button
            className="mystery-begin"
            onClick={() => generateStory()}
          >
            <span>Uncover the truth</span>
            <span className="mystery-button-arrow">↗</span>
          </button>

          <button className="mystery-back" onClick={goBack}>
            ← Back to worlds
          </button>

          <div className="mystery-divider">
            <span />
            ◈
            <span />
          </div>

          <div className="mystery-details">
          </div>
        </main>
      )}

      {loading && (
        <div className="mystery-loading">
          <div className="mystery-loader">⌕</div>
          <h2>
            Following the <span>evidence...</span>
          </h2>
          <p>Somewhere, a secret is waiting to be uncovered.</p>
        </div>
      )}

      {story && !loading && (
        <main className="mystery-story">
          <p className="mystery-story-label">
            CASE FILE · CHAPTER {turnCount}
          </p>

          <h1 className="mystery-story-title">
            Nothing is <span>as it seems.</span>
          </h1>

          <div className="mystery-story-content">{story}</div>

          {error && <p className="mystery-error">{error}</p>}

          {choices.length > 0 && !finished && (
            <section className="mystery-choices">
              <p className="mystery-choice-heading">
                WHAT WILL YOU DO NEXT?
              </p>

              <div className="mystery-choice-list">
                {choices.map((choice, index) => (
                  <button
                    key={index}
                    className="mystery-choice"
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
            <div className="mystery-ending">
              <p>◈ CASE CLOSED ◈</p>
              <h2>The truth has finally surfaced.</h2>

              <button
                className="mystery-begin"
                onClick={saveStory}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save to my archive ✧"}
              </button>

              {saveMessage && (
                <p className="mystery-error">{saveMessage}</p>
              )}

              <button
                className="mystery-back"
                onClick={restartStory}
              >
                Investigate another mystery ↗
              </button>
            </div>
          )}
          <button className="mystery-back" onClick={goBack}>
            ← Return to worlds
          </button>
        </main>
      )}

      {error && !story && !loading && (
        <div className="mystery-error-box">
          <p>{error}</p>
          <button onClick={() => generateStory()}>Try again</button>
        </div>
      )}

      <footer className="mystery-footer">
        DARK NARRATIVES · EVERY SECRET LEAVES A TRACE
      </footer>
    </div>
  );
}

const mysteryCSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Space+Mono:wght@400;700&display=swap');

* { box-sizing: border-box; }

.mystery-page {
  --gold: #e8c66f;
  --yellow: #f5df9b;
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  color: #fff8e8;
  background: radial-gradient(ellipse at 50% 35%, #382b12 0%, #171207 45%, #080704 100%);
  font-family: 'Space Mono', monospace;
}

.mystery-background {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 50% 45%, rgba(232,198,111,.12), transparent 65%);
  pointer-events: none;
}

.mystery-glow {
  position: absolute;
  width: 600px;
  height: 600px;
  left: 50%;
  top: 42%;
  transform: translate(-50%,-50%);
  background: radial-gradient(circle, rgba(232,198,111,.2), transparent 70%);
  filter: blur(65px);
  animation: mysteryGlow 8s ease-in-out infinite alternate;
  pointer-events: none;
}

@keyframes mysteryGlow {
  to { opacity: 1; transform: translate(-50%,-50%) scale(1.15); }
}

.mystery-particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.mystery-particles span {
  position: absolute;
  left: calc((var(--i) * 37) % 100 * 1%);
  top: calc((var(--i) * 19) % 100 * 1%);
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--gold);
  box-shadow: 0 0 12px var(--gold);
  opacity: 0;
  animation: mysteryFloat var(--duration) ease-in-out var(--delay) infinite;
}

@keyframes mysteryFloat {
  50% { opacity: .8; transform: translateY(-35px); }
}

.mystery-nav {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28px 48px;
}

.mystery-logo {
  background: none;
  border: none;
  color: #fff8e8;
  font: italic 500 26px 'Cormorant Garamond', serif;
  cursor: pointer;
}

.mystery-logo span { color: var(--gold); }

.mystery-nav-label {
  font-size: 10px;
  letter-spacing: .2em;
  color: rgba(255,248,232,.45);
}

.mystery-hero {
  position: relative;
  z-index: 2;
  min-height: calc(100vh - 110px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 35px 24px 80px;
  text-align: center;
  animation: mysteryEnter 1s ease both;
}

@keyframes mysteryEnter {
  from { opacity: 0; transform: translateY(25px); }
  to { opacity: 1; transform: translateY(0); }
}

.mystery-symbol {
  font-size: 65px;
  color: var(--gold);
  text-shadow: 0 0 30px rgba(232,198,111,.6);
}

.mystery-eyebrow {
  margin: 18px 0 20px;
  color: var(--gold);
  font-size: 10px;
  letter-spacing: .35em;
}

.mystery-hero h1 {
  margin: 0;
  font: 400 clamp(65px,10vw,112px)/1 'Cormorant Garamond',serif;
}

.mystery-hero h1 span {
  color: var(--gold);
  font-style: italic;
}

.mystery-tagline {
  margin: 24px 0 10px;
  font: italic 400 clamp(21px,3vw,29px) 'Cormorant Garamond',serif;
}

.mystery-description {
  margin: 8px 0 38px;
  color: rgba(255,248,232,.6);
  font-size: 11px;
  letter-spacing: .08em;
  line-height: 2;
}

.mystery-begin {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 22px;
  padding: 17px 30px;
  border: 1px solid rgba(255,255,255,.2);
  border-radius: 999px;
  background: linear-gradient(110deg,#d8b65d,#f2df9c);
  color: #211707;
  font: 700 11px 'Space Mono',monospace;
  letter-spacing: .12em;
  text-transform: uppercase;
  cursor: pointer;
  box-shadow: 0 0 35px rgba(232,198,111,.2);
  transition: all .35s ease;
}

.mystery-begin:hover {
  transform: translateY(-4px);
  box-shadow: 0 0 45px rgba(232,198,111,.45);
}

.mystery-button-arrow { font-size: 17px; }

.mystery-back {
  margin-top: 22px;
  background: transparent;
  border: none;
  color: rgba(255,248,232,.6);
  font: 11px 'Space Mono',monospace;
  cursor: pointer;
}

.mystery-back:hover { color: var(--gold); }

.mystery-divider {
  display: flex;
  align-items: center;
  gap: 18px;
  margin: 55px 0 30px;
  color: var(--gold);
}

.mystery-divider span {
  width: 80px;
  height: 1px;
  background: linear-gradient(90deg,transparent,var(--gold));
}

.mystery-divider span:last-child { transform: rotate(180deg); }

.mystery-details {
  display: flex;
  justify-content: center;
  gap: 65px;
}

.mystery-details div { text-align: center; }
.mystery-details span { color: var(--gold); font-size: 11px; letter-spacing: .2em; }
.mystery-details p { color: rgba(255,248,232,.6); font: italic 20px 'Cormorant Garamond',serif; }

.mystery-loading {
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

.mystery-loader {
  font-size: 65px;
  color: var(--gold);
  animation: mysteryPulse 2s ease-in-out infinite;
}

@keyframes mysteryPulse {
  50% { transform: scale(1.2) rotate(15deg); opacity: .6; }
}

.mystery-loading h2 { font: italic 40px 'Cormorant Garamond',serif; }
.mystery-loading h2 span { color: var(--gold); }
.mystery-loading p { font-size: 11px; color: #c0b69f; }

.mystery-story {
  position: relative;
  z-index: 2;
  max-width: 850px;
  margin: 50px auto 100px;
  padding: 35px 28px;
  animation: mysteryEnter .8s ease both;
}

.mystery-story-label {
  color: var(--gold);
  font-size: 10px;
  letter-spacing: .3em;
}

.mystery-story-title {
  font: italic 400 55px 'Cormorant Garamond',serif;
  margin: 18px 0 35px;
}

.mystery-story-title span { color: var(--gold); }

.mystery-story-content {
  white-space: pre-wrap;
  color: rgba(255,248,232,.88);
  font: 21px/1.9 'Cormorant Garamond',serif;
  padding: 30px 0;
  border-top: 1px solid rgba(232,198,111,.2);
  border-bottom: 1px solid rgba(232,198,111,.2);
}

.mystery-choices { margin-top: 45px; }
.mystery-choice-heading { color: var(--gold); font-size: 10px; letter-spacing: .25em; margin-bottom: 22px; }
.mystery-choice-list { display: flex; flex-direction: column; gap: 13px; }

.mystery-choice {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px;
  width: 100%;
  background: rgba(232,198,111,.06);
  border: 1px solid rgba(232,198,111,.2);
  border-radius: 12px;
  color: #fff8e8;
  text-align: left;
  font: 15px 'Cormorant Garamond',serif;
  cursor: pointer;
  transition: all .3s ease;
}

.mystery-choice > span:first-child { color: var(--gold); font: 11px 'Space Mono',monospace; }
.mystery-choice:hover:not(:disabled) { background: rgba(232,198,111,.15); border-color: var(--gold); transform: translateX(5px); }
.mystery-choice:disabled { opacity: .5; cursor: wait; }
.choice-arrow { margin-left: auto; color: var(--gold); }

.mystery-ending { text-align: center; margin-top: 45px; }
.mystery-ending > p { color: var(--gold); letter-spacing: .3em; font-size: 11px; }
.mystery-ending h2 { font: italic 30px 'Cormorant Garamond',serif; }

.mystery-error,.mystery-error-box { color: #ffb5a0; font-size: 12px; }
.mystery-error-box { position: relative; z-index: 3; text-align: center; }
.mystery-error-box button { cursor: pointer; }

.mystery-footer {
  position: relative;
  z-index: 2;
  padding: 22px;
  text-align: center;
  font-size: 9px;
  letter-spacing: .25em;
  color: rgba(255,248,232,.3);
  border-top: 1px solid rgba(255,255,255,.06);
}

@media (max-width:640px) {
  .mystery-nav { padding: 22px 18px; }
  .mystery-logo { font-size: 22px; }
  .mystery-nav-label { font-size: 8px; }
  .mystery-hero { min-height: calc(100svh - 80px); padding: 40px 20px; }
  .mystery-hero h1 { font-size: 65px; }
  .mystery-tagline { font-size: 23px; }
  .mystery-description { font-size: 10px; max-width: 300px; }
  .mystery-details { gap: 18px; }
  .mystery-details p { font-size: 15px; }
  .mystery-divider { margin: 35px 0 20px; }
  .mystery-story { padding: 30px 20px; }
  .mystery-story-title { font-size: 42px; }
  .mystery-story-content { font-size: 19px; }
}

@media (prefers-reduced-motion: reduce) {
  .mystery-glow,.mystery-particles span,.mystery-loader { animation: none; }
}
`;
