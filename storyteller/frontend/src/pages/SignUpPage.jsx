
import { SignUp } from "@clerk/react";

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

export default function SignUpPage() {
  return (
    <div className="auth-page">
      <div className="auth-heading">
        <p>ENTER THE UNKNOWN</p>
        <h1>Begin your story.</h1>
        <span>Create an account. Unleash your imagination.</span>
      </div>

      <SignUp
        routing="hash"
        appearance={appearance}
      />
    </div>
  );
}
