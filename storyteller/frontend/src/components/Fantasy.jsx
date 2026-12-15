import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/react";

export default function Fantasy({ onBack }) {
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

  // ---------------- STORY GENERATION ----------------

  const generateStory = async (choice = "") => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "http://https://dark-narratives.onrender.com/generate-story",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            genre: "Fantasy",
            choice: choice,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to generate your story.");
      }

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
      setError(
        "The magic seems to have faded. Please try again."
      );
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

    const response = await fetch(`${import.meta.env.VITE_API_URL}/generate-stories`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        genre: "Fantasy",
        title: "A world unwritten",
        content: story,
      }),
    });

    if (!response.ok) {
      throw new Error("Unable to save your story.");
    }

    setSaveMessage("Story saved to your archive ✧");
  } catch (err) {
    console.error(err);
    setSaveMessage("Couldn't save your story. Please try again.");
  } finally {
    setSaving(false);
  }
};
  // ---------------- RESET ----------------

  const restartStory = () => {
    setStory("");
    setChoices([]);
    setTurnCount(0);
    setFinished(false);
    setError("");
  };

  // ---------------- BACK ----------------

  const goBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate("/genres");
    }
  };

  return (
    <div className="fantasy-page">

      <style>{fantasyCSS}</style>

      {/* BACKGROUND */}

      <div className="fantasy-background" />

      <div className="fantasy-glow" />

      <div className="fantasy-particles">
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

      {/* NAVIGATION */}

      <header className="fantasy-nav">

        <button
          className="fantasy-logo"
          onClick={goBack}
        >
          Dark<span>Narratives</span>
        </button>

        <span className="fantasy-nav-label">
          WORLD 01 / FANTASY
        </span>

      </header>

      {/* HERO */}

      {!story && !loading && (

        <main className="fantasy-hero">

          <div className="fantasy-symbol">
            ✧
          </div>

          <p className="fantasy-eyebrow">
            THE WORLD OF MAGIC AND MYTH
          </p>

          <h1>
            Fantasy <span>Realm</span>
          </h1>

          <p className="fantasy-tagline">
            Where magic remembers what mortals forget.
          </p>

          <p className="fantasy-description">
            Ancient kingdoms. Forgotten gods.
            Stories waiting to be told.
          </p>

          <button
            className="fantasy-begin"
            onClick={() => generateStory()}
          >
            <span>Begin your story</span>
            <span className="fantasy-button-arrow">↗</span>
          </button>

          <button
            className="fantasy-back"
            onClick={goBack}
          >
            ← Back to worlds
          </button>

          <div className="fantasy-divider">
            <span />
            ✧
            <span />
          </div>

          <div className="fantasy-details">

            

          </div>

        </main>
      )}

      {/* LOADING */}

      {loading && (

        <div className="fantasy-loading">

          <div className="magic-loader">
            ✧
          </div>

          <h2>
            Weaving your <span>destiny...</span>
          </h2>

          <p>
            Somewhere, a new world is taking shape.
          </p>

        </div>
      )}

      {/* STORY */}

      {story && !loading && (

        <main className="fantasy-story">

          <p className="fantasy-story-label">
            YOUR STORY · CHAPTER {turnCount}
          </p>

          <h1 className="fantasy-story-title">
            A world <span>unwritten.</span>
          </h1>

          <div className="fantasy-story-content">
            {story}
          </div>

          {error && (
            <p className="fantasy-error">{error}</p>
          )}

          {/* CHOICES */}

          {choices.length > 0 && !finished && (

            <section className="fantasy-choices">

              <p className="fantasy-choice-heading">
                WHAT HAPPENS NEXT?
              </p>

              <div className="fantasy-choice-list">

                {choices.map((choice, index) => (

                  <button
                    key={index}
                    className="fantasy-choice"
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

            <div className="fantasy-ending">

              <p>✧ THE END ✧</p>

              <h2>
                Every ending is another beginning.
              </h2>

              <button
  className="fantasy-begin"
  onClick={saveStory}
  disabled={saving}
>
  {saving ? "Saving..." : "Save to my archive ✧"}
</button>

{saveMessage && (
  <p className="fantasy-error">{saveMessage}</p>
)}

<button
  className="fantasy-back"
  onClick={restartStory}
>
  Create another story ↗
</button>

            </div>
          )}

          <button
            className="fantasy-back"
            onClick={goBack}
          >
            ← Return to worlds
          </button>

        </main>
      )}

      {/* ERROR BEFORE STORY */}

      {error && !story && !loading && (

        <div className="fantasy-error-box">
          <p>{error}</p>

          <button onClick={() => generateStory()}>
            Try again
          </button>
        </div>
      )}

      {/* FOOTER */}

      <footer className="fantasy-footer">
        DARK NARRATIVES · WHERE STORIES COME ALIVE
      </footer>

    </div>
  );
}

// ---------------- CSS ----------------

const fantasyCSS = `

@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Space+Mono:wght@400;700&display=swap');

* {
  box-sizing: border-box;
}

.fantasy-page {
  --purple: #a78bfa;
  --pink: #e879c1;
  --gold: #e9c77b;

  position: relative;
  min-height: 100vh;
  overflow: hidden;

  color: #f4ecff;

  background:
    radial-gradient(
      ellipse at 50% 35%,
      #24113b 0%,
      #110b22 42%,
      #05040c 100%
    );

  font-family: 'Space Mono', monospace;
}

/* BACKGROUND */

.fantasy-background {
  position: absolute;
  inset: 0;

  background:
    radial-gradient(
      ellipse at 50% 45%,
      rgba(167, 139, 250, 0.12),
      transparent 60%
    ),
    linear-gradient(
      135deg,
      rgba(90, 45, 130, 0.1),
      transparent 60%
    );

  pointer-events: none;
}

/* GLOW */

.fantasy-glow {
  position: absolute;

  width: 600px;
  height: 600px;

  left: 50%;
  top: 42%;

  transform: translate(-50%, -50%);

  background: radial-gradient(
    circle,
    rgba(167, 139, 250, 0.22),
    rgba(232, 121, 193, 0.1) 40%,
    transparent 70%
  );

  filter: blur(65px);

  animation: fantasyGlow 8s ease-in-out infinite alternate;

  pointer-events: none;
}

@keyframes fantasyGlow {
  from {
    opacity: 0.6;
    transform: translate(-50%, -50%) scale(0.9);
  }

  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.15);
  }
}

/* PARTICLES */

.fantasy-particles {
  position: absolute;
  inset: 0;

  pointer-events: none;
  overflow: hidden;
}

.fantasy-particles span {
  position: absolute;

  left: calc((var(--i) * 37) % 100 * 1%);
  top: calc((var(--i) * 19) % 100 * 1%);

  width: 3px;
  height: 3px;

  background: #e9c77b;
  border-radius: 50%;

  opacity: 0;

  box-shadow: 0 0 12px #c4a5ff;

  animation:
    fantasyFloat var(--duration) ease-in-out
    var(--delay) infinite;
}

@keyframes fantasyFloat {
  0%, 100% {
    opacity: 0;
    transform: translateY(20px);
  }

  50% {
    opacity: 0.8;
    transform: translateY(-35px);
  }
}

/* NAVIGATION */

.fantasy-nav {
  position: relative;
  z-index: 2;

  display: flex;
  align-items: center;
  justify-content: space-between;

  padding: 28px 48px;
}

.fantasy-logo {
  background: none;
  border: none;

  color: #f4ecff;

  font: italic 500 26px 'Cormorant Garamond', serif;

  cursor: pointer;
}

.fantasy-logo span {
  color: var(--pink);
}

.fantasy-nav-label {
  font-size: 10px;
  letter-spacing: 0.2em;

  color: rgba(244, 236, 255, 0.45);
}

/* HERO */

.fantasy-hero {
  position: relative;
  z-index: 2;

  min-height: calc(100vh - 110px);

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  padding: 35px 24px 80px;

  text-align: center;

  animation: fantasyEnter 1s ease both;
}

@keyframes fantasyEnter {
  from {
    opacity: 0;
    transform: translateY(25px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* SYMBOL */

.fantasy-symbol {
  font-size: 55px;

  color: var(--gold);

  text-shadow:
    0 0 20px rgba(233, 199, 123, 0.7),
    0 0 50px rgba(167, 139, 250, 0.5);

  animation: symbolFloat 5s ease-in-out infinite;
}

@keyframes symbolFloat {
  50% {
    transform: translateY(-10px) rotate(12deg);
  }
}

/* HEADING */

.fantasy-eyebrow {
  margin: 18px 0 20px;

  color: var(--gold);

  font-size: 10px;
  letter-spacing: 0.35em;
}

.fantasy-hero h1 {
  margin: 0;

  font: 400 clamp(65px, 10vw, 112px)/1
    'Cormorant Garamond', serif;

  text-shadow: 0 0 50px rgba(167, 139, 250, 0.25);
}

.fantasy-hero h1 span {
  color: #c7a8f5;
  font-style: italic;
}

.fantasy-tagline {
  margin: 24px 0 10px;

  font: italic 400 clamp(21px, 3vw, 29px)
    'Cormorant Garamond', serif;

  color: #e8d8ff;
}

.fantasy-description {
  margin: 8px 0 38px;

  color: rgba(244, 236, 255, 0.6);

  font-size: 11px;
  letter-spacing: 0.08em;

  line-height: 2;
}

/* BEGIN BUTTON */

.fantasy-begin {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 22px;

  padding: 17px 30px;

  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 999px;

  background: linear-gradient(
    110deg,
    #a78bfa,
    #d28bdc,
    #ef9bb9
  );

  color: #160d25;

  font: 700 11px 'Space Mono', monospace;

  letter-spacing: 0.12em;
  text-transform: uppercase;

  cursor: pointer;

  box-shadow: 0 0 35px rgba(167, 139, 250, 0.25);

  transition: all 0.35s ease;
}

.fantasy-begin:hover {
  transform: translateY(-4px);

  box-shadow:
    0 0 25px rgba(167, 139, 250, 0.55),
    0 0 65px rgba(232, 121, 193, 0.3);
}

.fantasy-button-arrow {
  font-size: 17px;
}

/* BACK */

.fantasy-back {
  margin-top: 22px;

  background: transparent;
  border: none;

  color: rgba(244, 236, 255, 0.6);

  font: 11px 'Space Mono', monospace;

  cursor: pointer;

  transition: color 0.3s ease;
}

.fantasy-back:hover {
  color: var(--pink);
}

/* DIVIDER */

.fantasy-divider {
  display: flex;
  align-items: center;
  gap: 18px;

  margin: 55px 0 30px;

  color: var(--gold);
  opacity: 0.65;
}

.fantasy-divider span {
  width: 80px;
  height: 1px;

  background: linear-gradient(
    90deg,
    transparent,
    #a78bfa
  );
}

.fantasy-divider span:last-child {
  transform: rotate(180deg);
}

/* DETAILS */

.fantasy-details {
  display: flex;
  justify-content: center;
  gap: 65px;
}

.fantasy-details div {
  text-align: center;
}

.fantasy-details span {
  color: var(--pink);
  font-size: 11px;
  letter-spacing: 0.2em;
}

.fantasy-details p {
  color: rgba(244, 236, 255, 0.6);

  font: italic 20px 'Cormorant Garamond', serif;
}

/* LOADING */

.fantasy-loading {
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

.magic-loader {
  font-size: 65px;
  color: var(--gold);

  animation: symbolFloat 2s ease-in-out infinite;
}

.fantasy-loading h2 {
  font: italic 40px 'Cormorant Garamond', serif;
}

.fantasy-loading h2 span {
  color: var(--pink);
}

.fantasy-loading p {
  font-size: 11px;
  color: #aaa0bc;
}

/* STORY */

.fantasy-story {
  position: relative;
  z-index: 2;

  max-width: 850px;
  margin: 50px auto 100px;

  padding: 35px 28px;

  animation: fantasyEnter 0.8s ease both;
}

.fantasy-story-label {
  color: var(--gold);

  font-size: 10px;
  letter-spacing: 0.3em;
}

.fantasy-story-title {
  font: italic 400 55px 'Cormorant Garamond', serif;

  margin: 18px 0 35px;
}

.fantasy-story-title span {
  color: var(--pink);
}

.fantasy-story-content {
  white-space: pre-wrap;

  color: rgba(244, 236, 255, 0.88);

  font: 21px/1.9 'Cormorant Garamond', serif;

  padding: 30px 0;

  border-top: 1px solid rgba(167, 139, 250, 0.2);
  border-bottom: 1px solid rgba(167, 139, 250, 0.2);
}

/* CHOICES */

.fantasy-choices {
  margin-top: 45px;
}

.fantasy-choice-heading {
  color: var(--gold);

  font-size: 10px;
  letter-spacing: 0.25em;

  margin-bottom: 22px;
}

.fantasy-choice-list {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.fantasy-choice {
  display: flex;
  align-items: center;
  gap: 20px;

  padding: 20px;

  width: 100%;

  background: rgba(167, 139, 250, 0.06);

  border: 1px solid rgba(167, 139, 250, 0.2);
  border-radius: 12px;

  color: #f4ecff;

  text-align: left;

  font: 15px 'Cormorant Garamond', serif;

  cursor: pointer;

  transition: all 0.3s ease;
}

.fantasy-choice > span:first-child {
  color: var(--pink);
  font: 11px 'Space Mono', monospace;
}

.fantasy-choice:hover:not(:disabled) {
  background: rgba(167, 139, 250, 0.15);
  border-color: var(--purple);
  transform: translateX(5px);
}

.fantasy-choice:disabled {
  opacity: 0.5;
  cursor: wait;
}

.choice-arrow {
  margin-left: auto;
  color: var(--gold);
}

/* ENDING */

.fantasy-ending {
  text-align: center;
  margin-top: 45px;
}

.fantasy-ending > p {
  color: var(--gold);
  letter-spacing: 0.3em;
  font-size: 11px;
}

.fantasy-ending h2 {
  font: italic 30px 'Cormorant Garamond', serif;
}

/* ERRORS */

.fantasy-error,
.fantasy-error-box {
  color: #ff9aab;
  font-size: 12px;
}

.fantasy-error-box {
  position: relative;
  z-index: 3;
  text-align: center;
}

/* FOOTER */

.fantasy-footer {
  position: relative;
  z-index: 2;

  padding: 22px;

  text-align: center;

  font-size: 9px;
  letter-spacing: 0.25em;

  color: rgba(244, 236, 255, 0.3);

  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

/* RESPONSIVE */

@media (max-width: 640px) {

  .fantasy-nav {
    padding: 22px 18px;
  }

  .fantasy-logo {
    font-size: 22px;
  }

  .fantasy-nav-label {
    font-size: 8px;
  }

  .fantasy-hero {
    min-height: calc(100svh - 80px);
    padding: 40px 20px;
  }

  .fantasy-hero h1 {
    font-size: 65px;
  }

  .fantasy-tagline {
    font-size: 23px;
  }

  .fantasy-description {
    font-size: 10px;
    max-width: 300px;
  }

  .fantasy-details {
    gap: 18px;
  }

  .fantasy-details p {
    font-size: 15px;
  }

  .fantasy-divider {
    margin: 35px 0 20px;
  }

  .fantasy-story {
    padding: 30px 20px;
  }

  .fantasy-story-title {
    font-size: 42px;
  }

  .fantasy-story-content {
    font-size: 19px;
  }

}

@media (prefers-reduced-motion: reduce) {
  .fantasy-glow,
  .fantasy-particles span,
  .fantasy-symbol,
  .magic-loader {
    animation: none;
  }
}

`;
