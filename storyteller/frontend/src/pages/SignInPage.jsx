
import { SignIn } from "@clerk/react";

const appearance = {
  variables: {
    colorPrimary: "#a78bfa",
    colorBackground: "#101018",
    colorForeground: "#f5f3ff",
    colorInput: "#191925",
    colorInputForeground: "#ffffff",
    colorMuted: "#191925",
    colorMutedForeground: "#a1a1aa",
    colorBorder: "#343044",
    borderRadius: "14px",
    fontFamily: "inherit",
    fontFamilyButtons: "inherit",
  },
  elements: {
    socialButtonsBlockButtonText: {
      color: "#ffffff",
    },
  },
};

export default function SignInPage() {
  return (
    <div className="auth-page">
      <div className="auth-heading">
        <p>WELCOME BACK</p>
        <h1>Return to the dark.</h1>
        <span>Your stories are waiting.</span>
      </div>

      <SignIn
        routing="hash"
        appearance={appearance}
      />
    </div>
  );
}
