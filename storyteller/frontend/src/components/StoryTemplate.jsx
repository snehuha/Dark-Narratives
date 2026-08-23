import { useState, useEffect } from "react";

function StoryTemplate({
  genre,
  title,
  glowColor,
  borderColor,
  buttonHover,
  onBack
}) {

  // ============================================================
  // STATES
  // ============================================================

  const [fullStory, setFullStory] = useState("");

  const [currentScene, setCurrentScene] = useState("");

  const [displayedText, setDisplayedText] = useState("");

  const [choices, setChoices] = useState([]);

  const [loading, setLoading] = useState(false);

  const [showChoices, setShowChoices] = useState(false);

  const [turnCount, setTurnCount] = useState(0);

  const [storyEnded, setStoryEnded] = useState(false);

  const [endingPending, setEndingPending] = useState(false);


  // ============================================================
  // TYPING ANIMATION
  // ============================================================

  useEffect(() => {

    if (!currentScene) {
      return;
    }

    let i = 0;

    setDisplayedText("");
    setShowChoices(false);


    const interval = setInterval(() => {

      if (i < currentScene.length) {

        setDisplayedText(
          currentScene.slice(0, i + 1)
        );

        i++;

      } else {

        clearInterval(interval);


        // Add completed scene to full story
        setFullStory((prev) => {

          if (prev) {
            return (
              prev +
              "\n\n" +
              currentScene
            );
          }

          return currentScene;

        });


        setDisplayedText("");


        // ------------------------------------------------------
        // FINAL SCENE
        // ------------------------------------------------------

        if (endingPending) {

          setTimeout(() => {

            setStoryEnded(true);
            setEndingPending(false);

          }, 500);

        }


        // ------------------------------------------------------
        // NORMAL SCENE
        // ------------------------------------------------------

        else {

          setTimeout(() => {

            setShowChoices(true);

          }, 500);

        }

      }

    }, 20);


    return () => {
      clearInterval(interval);
    };

  }, [currentScene, endingPending]);


  // ============================================================
  // GENERATE STORY
  // ============================================================

  const generateStory = async (userChoice = "") => {

    try {

      setLoading(true);
      setShowChoices(false);


      // ------------------------------------------------------
      // TURN 5 = FINAL CHOICE
      // ------------------------------------------------------

      const shouldEnd =
        turnCount >= 5 &&
        userChoice !== "";


      console.log(
        "TURN:",
        turnCount
      );

      console.log(
        "ENDING:",
        shouldEnd
      );


      // ------------------------------------------------------
      // API REQUEST
      // ------------------------------------------------------

      const res = await fetch(
        "http://127.0.0.1:8000/generate-story",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({

            genre: genre,

            choice: userChoice,

            story_so_far: fullStory,

            turn: turnCount,

            max_turns: 5

          })
        }
      );


      const data = await res.json();


      // ------------------------------------------------------
      // DEBUG
      // ------------------------------------------------------

      console.log(
        "AI RESPONSE:",
        JSON.stringify(data, null, 2)
      );


      // ------------------------------------------------------
      // ERROR
      // ------------------------------------------------------

      if (data.error) {

        console.error(
          "AI ERROR:",
          data.error
        );

        setLoading(false);

        return;
      }


      // ------------------------------------------------------
      // CLEAN STORY
      // ------------------------------------------------------

      const storyText = (
        data.story || ""
      )
        .replace(/\\n/g, "\n")
        .trim();


      if (!storyText) {

        console.error(
          "AI returned empty story."
        );

        setLoading(false);

        return;
      }


      // ------------------------------------------------------
      // SET SCENE
      // ------------------------------------------------------

      setCurrentScene(storyText);


      // ------------------------------------------------------
      // SET CHOICES
      // ------------------------------------------------------

      setChoices(
        data.choices || []
      );


      // ------------------------------------------------------
      // INCREASE TURN
      // ------------------------------------------------------

      setTurnCount(
        (prev) => prev + 1
      );


      // ------------------------------------------------------
      // FINAL SCENE
      // ------------------------------------------------------

      if (
        shouldEnd ||
        data.ended === true
      ) {

        setEndingPending(true);

        setChoices([]);

      }

    } catch (err) {

      console.error(
        "Story generation error:",
        err
      );

    } finally {

      setLoading(false);

    }

  };


  // ============================================================
  // SAVE STORY
  // ============================================================

  const saveStory = async () => {

    try {

      const res = await fetch(
        "http://127.0.0.1:8000/stories",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({

            genre: genre,

            title: title,

            content: fullStory

          })
        }
      );


      if (!res.ok) {
        throw new Error(
          "Failed to save story"
        );
      }


      alert(
        "Story saved successfully!"
      );

    } catch (err) {

      console.error(
        "Save error:",
        err
      );

      alert(
        "Could not save story."
      );

    }

  };


  // ============================================================
  // UI
  // ============================================================

  return (

    <div
      className="
        min-h-screen
        w-full
        flex
        flex-col
        items-center
        bg-black
        text-white
        relative
        overflow-y-auto
      "
    >

      {/* Background glow */}

      <div
        className={`
          absolute
          inset-0
          ${glowColor}
        `}
      />


      {/* Main content */}

      <div
        className="
          relative
          z-10
          text-center
          px-6
          max-w-3xl
          w-full
          py-10
        "
      >


        {/* ====================================================
            TITLE
        ==================================================== */}

        <h1
          className="
            text-5xl
            mb-6
          "
          style={{
            fontFamily: "'Cinzel', serif"
          }}
        >
          {title}
        </h1>


        {/* ====================================================
            BEGIN STORY
        ==================================================== */}

        {!fullStory && !loading && (

          <div
            className="
              flex
              flex-col
              items-center
              gap-4
            "
          >

            <button
              onClick={() => generateStory()}
              className={`
                px-8
                py-4
                border
                ${borderColor}
                rounded-xl
                ${buttonHover}
                transition
              `}
            >
              Begin Story
            </button>


            <button
              onClick={onBack}
              className="
                px-6
                py-3
                border
                border-white/20
                rounded-xl
                hover:bg-white/10
                transition
              "
            >
              Back
            </button>

          </div>

        )}


        {/* ====================================================
            STORY CARD
        ==================================================== */}

        {(fullStory || displayedText) && (

          <div
            className="
              mt-8
              text-left
              bg-white/5
              p-6
              rounded-2xl
              border
              border-white/10
              backdrop-blur-sm
            "
          >

            {/* Completed story */}

            {fullStory && (

              <p
                className="
                  whitespace-pre-line
                  text-gray-400
                  leading-relaxed
                  text-lg
                "
              >
                {fullStory}
              </p>

            )}


            {/* Current scene */}

            {displayedText && (

              <div
                className="
                  mt-6
                  text-white
                  whitespace-pre-line
                  leading-relaxed
                  text-lg
                "
              >
                {displayedText}
              </div>

            )}

          </div>

        )}


        {/* ====================================================
            CHOICES
        ==================================================== */}

        {showChoices &&
          choices.length === 2 &&
          !storyEnded &&
          !endingPending &&
          !loading && (

            <div
              className="
                mt-6
                flex
                flex-col
                gap-4
              "
            >

              {choices.map(
                (choice, index) => (

                  <button
                    key={index}
                    onClick={() =>
                      generateStory(choice)
                    }
                    className={`
                      border
                      ${borderColor}
                      p-4
                      rounded-xl
                      ${buttonHover}
                      transition-all
                      duration-200
                      text-left
                    `}
                  >
                    {choice}
                  </button>

                )
              )}

            </div>

          )}


        {/* ====================================================
            LOADING
        ==================================================== */}

        {loading && (

          <p
            className="
              mt-6
              text-gray-400
              italic
            "
          >
            The darkness stirs...
          </p>

        )}


        {/* ====================================================
            END
        ==================================================== */}

        {storyEnded && !loading && (

          <div
            className="
              mt-10
              flex
              flex-col
              items-center
            "
          >

            <h2
              className="
                text-4xl
                text-yellow-400
                mb-6
              "
              style={{
                fontFamily: "'Cinzel', serif"
              }}
            >
              The End
            </h2>


            {/* Buttons */}

            <div
              className="
                flex
                gap-4
                justify-center
                flex-wrap
              "
            >

              {/* Save Story */}

              <button
                onClick={saveStory}
                className="
                  px-6
                  py-3
                  border
                  border-green-400
                  rounded-xl
                  hover:bg-green-500/20
                  transition
                "
              >
                Save Story
              </button>


              {/* Back to Home */}

              <button
                onClick={onBack}
                className="
                  px-6
                  py-3
                  border
                  border-white/30
                  rounded-xl
                  hover:bg-white/10
                  transition
                "
              >
                Back to Home
              </button>

            </div>

          </div>

        )}

      </div>

    </div>

  );
}

export default StoryTemplate;