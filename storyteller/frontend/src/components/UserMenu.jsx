
import { Show, UserButton } from "@clerk/react";
import { useNavigate } from "react-router-dom";

function UserMenu() {
  const navigate = useNavigate();

  return (
    <div className="user-menu">
      <Show when="signed-out">
        <button
          className="btn btn--ghost"
          onClick={() => navigate("/sign-in")}
        >
          Log In
        </button>

        <button
          className="btn btn--primary"
          onClick={() => navigate("/sign-up")}
        >
          Sign Up
        </button>
      </Show>

      <Show when="signed-in">
        <UserButton />
      </Show>
    </div>
  );
}

export default UserMenu;
