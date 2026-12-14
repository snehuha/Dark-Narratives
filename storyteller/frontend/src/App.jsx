
import { Routes, Route, useNavigate } from "react-router-dom";

import Genre from "./components/Genre.jsx";
import Discover from "./components/Discover.jsx";
import Fantasy from "./components/Fantasy.jsx";
import Horror from "./components/Horror.jsx";
import Mystery from "./components/Mystery.jsx";
import Scifi from "./components/Scifi.jsx";
import SavedStories from "./components/SavedStories.jsx";

import SignInPage from "./pages/SignInPage.jsx";
import SignUpPage from "./pages/SignUpPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import "./index.css";
import "./App.css";

function App() {
  const navigate = useNavigate();

  const handleSelectGenre = (genre) => {
    switch (genre) {
      case "Fantasy":
        navigate("/fantasy");
        break;
      case "Horror":
        navigate("/horror");
        break;
      case "Mystery":
        navigate("/mystery");
        break;
      case "Sci-fi":
        navigate("/scifi");
        break;
      case "Saved":
        navigate("/saved");
        break;
      default:
        console.warn("Unknown genre:", genre);
    }
  };

  return (
  <>
    <Routes>
      {/* Authentication */}
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="/sign-up" element={<SignUpPage />} />

      {/* Main landing page */}
      <Route path="/" element={<Discover />} />

      {/* Genre selection */}
      <Route
        path="/genres"
        element={
          <Genre
            onSelectGenre={handleSelectGenre}
            onBack={() => navigate("/")}
            onOpenSaved={() => navigate("/saved")}
          />
        }
      />

      {/* Individual genres */}
      <Route
        path="/fantasy"
        element={<Fantasy onBack={() => navigate("/genres")} />}
      />

      <Route
        path="/horror"
        element={<Horror onBack={() => navigate("/genres")} />}
      />

      <Route
        path="/mystery"
        element={<Mystery onBack={() => navigate("/genres")} />}
      />

      <Route
        path="/scifi"
        element={<Scifi onBack={() => navigate("/genres")} />}
      />

      {/* Protected Saved Stories */}
      <Route
        path="/saved"
        element={
          <ProtectedRoute>
            <SavedStories onBack={() => navigate("/")} />
          </ProtectedRoute>
        }
      />
    </Routes>
  </>
);
}

export default App;
