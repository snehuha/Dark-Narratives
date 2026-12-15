import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/react";

function SavedStories({ onBack }) {
  const navigate = useNavigate();
  const { isLoaded, isSignedIn, getToken } = useAuth();

  const [stories, setStories] = useState([]);
  const [userEmail, setUserEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUserAndStories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = await getToken();

      if (!token) {
        throw new Error("Session expired. Please log in again.");
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      // Fetch logged-in user details
      const userResponse = await fetch(
        "https://dark-narratives.onrender.com/me",
        { headers }
      );

      if (!userResponse.ok) {
        throw new Error("Could not retrieve your account details.");
      }

      const userData = await userResponse.json();
      setUserEmail(userData.email || "");

      // Fetch saved stories
      const storiesResponse = await fetch(
        "https://dark-narratives.onrender.com/stories",
        { headers }
      );

      if (!storiesResponse.ok) {
        throw new Error("Unable to retrieve your archive.");
      }

      const storiesData = await storiesResponse.json();
      setStories(Array.isArray(storiesData) ? storiesData : []);

    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      setLoading(false);
      navigate("/sign-in", { replace: true });
      return;
    }

    fetchUserAndStories();
  }, [isLoaded, isSignedIn, fetchUserAndStories, navigate]);

  const goBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#08070d] text-white px-6 py-10 md:px-12">

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');

        .archive-font {
          font-family: 'Cinzel', serif;
        }

        .archive-body {
          font-family: 'DM Sans', sans-serif;
        }

        .archive-glow {
          background: radial-gradient(circle, rgba(126, 68, 190, 0.16), transparent 70%);
        }

        .story-card {
          background: linear-gradient(135deg, rgba(255,255,255,0.055), rgba(255,255,255,0.015));
          border: 1px solid rgba(255,255,255,0.09);
          transition: all 0.35s ease;
        }

        .story-card:hover {
          border-color: rgba(174, 119, 230, 0.45);
          transform: translateY(-4px);
          box-shadow: 0 15px 50px rgba(91, 39, 143, 0.12);
        }

        .archive-loader {
          width: 38px;
          height: 38px;
          border: 2px solid rgba(255,255,255,0.12);
          border-top-color: #b58ae8;
          border-radius: 50%;
          animation: archive-spin 0.8s linear infinite;
        }

        @keyframes archive-spin {
          to { transform: rotate(360deg); }
        }

        .archive-fade {
          animation: archive-fade 0.8s ease both;
        }

        @keyframes archive-fade {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="archive-glow absolute -top-40 -left-40 w-[600px] h-[600px]" />
        <div className="archive-glow absolute top-[40%] -right-60 w-[600px] h-[600px]" />

        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage: "radial-gradient(#c4a3e8 1px, transparent 1px)",
            backgroundSize: "45px 45px"
          }}
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">

        {/* Navigation */}
        <nav className="flex justify-between items-center mb-20">
          <button
            onClick={goBack}
            className="archive-body flex items-center gap-3 text-gray-400 hover:text-white transition text-sm tracking-widest"
          >
            <span className="text-xl">←</span>
            BACK
          </button>

          <p className="archive-font tracking-[5px] text-sm text-purple-300">
            DARK NARRATIVES
          </p>
        </nav>

        {/* Header */}
        <header className="archive-fade mb-16">
          <p className="archive-body text-purple-300 uppercase tracking-[6px] text-xs mb-5">
            A collection of imagined worlds
          </p>

          <h1 className="archive-font text-5xl md:text-7xl font-medium leading-tight">
            Your <span className="text-purple-300 italic">Archive.</span>
          </h1>

          <div className="w-20 h-[1px] bg-purple-400/70 mt-8 mb-6" />

          <div className="flex flex-wrap items-center gap-4 text-gray-500 archive-body text-sm">
            <span>Every story leaves a trace.</span>
            <span className="text-purple-400">✦</span>

            {userEmail && (
              <span className="text-purple-200">
                {userEmail}
              </span>
            )}

            <span className="text-purple-400">✦</span>

            <span>
              {stories.length} {stories.length === 1 ? "story" : "stories"} collected
            </span>
          </div>
        </header>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-28 gap-6">
            <div className="archive-loader" />
            <p className="archive-body text-gray-400 text-sm tracking-[3px] uppercase">
              Opening your archive...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="text-center py-24">
            <p className="archive-font text-2xl text-purple-200 mb-4">
              Something obscures the archive.
            </p>

            <p className="archive-body text-gray-500 mb-8">
              {error}
            </p>

            <button
              onClick={fetchUserAndStories}
              className="archive-body px-7 py-3 border border-purple-400/40 rounded-full hover:bg-purple-500/15 transition"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && stories.length === 0 && (
          <div className="story-card rounded-3xl text-center py-24 px-6 archive-fade">
            <div className="text-5xl text-purple-300/70 mb-7">✧</div>

            <h2 className="archive-font text-3xl mb-4">
              The pages are still blank.
            </h2>

            <p className="archive-body text-gray-500 max-w-md mx-auto leading-7 mb-9">
              Your next adventure is waiting to be written.
              Create a story, make your choices, and preserve
              the worlds you discover.
            </p>

            <button
              onClick={goBack}
              className="archive-body px-8 py-3 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-200 hover:bg-purple-500/30 transition tracking-wider text-sm"
            >
              DISCOVER STORIES →
            </button>
          </div>
        )}

        {/* Stories */}
        {!loading && !error && stories.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 archive-fade">
            {stories.map((story, index) => (
              <article
                key={story.id ?? index}
                className="story-card rounded-2xl p-7 md:p-9 relative overflow-hidden group"
              >
                <div className="absolute -top-20 -right-20 w-48 h-48 rounded-full bg-purple-500/10 blur-3xl opacity-0 group-hover:opacity-100 transition duration-500" />

                <div className="relative z-10">
                  <div className="flex justify-between items-center mb-7">
                    <span className="archive-body text-[10px] uppercase tracking-[4px] text-purple-300">
                      {story.genre || "Untitled genre"}
                    </span>

                    <span className="archive-font text-xs text-gray-600">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h2 className="archive-font text-2xl md:text-3xl text-white/90 mb-5 leading-snug group-hover:text-purple-200 transition">
                    {story.title || "Untitled Story"}
                  </h2>

                  <div className="w-10 h-[1px] bg-purple-400/60 mb-6" />

                  <p className="archive-body text-gray-400 text-sm leading-8 whitespace-pre-line line-clamp-[8]">
                    {story.content}
                  </p>

                  <div className="mt-8 pt-5 border-t border-white/10 flex items-center justify-between">
                    <span className="archive-body text-[10px] text-gray-600 uppercase tracking-[3px]">
                      Preserved in the archive
                    </span>

                    <span className="text-purple-300 text-lg">✧</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Footer */}
        <footer className="archive-body text-center text-gray-700 text-xs tracking-[3px] uppercase mt-24 pb-8">
          Some stories never really end.
        </footer>

      </div>
    </div>
  );
}

export default SavedStories;
