import React, { useEffect } from "react";
import { Brand } from "./common";
import "./splash.css";

export default function Splash({ finish }) {
  useEffect(() => {
    const dismiss = () => finish(false);
    const timer = setTimeout(dismiss, 2200);
    window.addEventListener("keydown", dismiss);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", dismiss);
    };
  }, [finish]);

  return (
    <div
      className="brand-intro"
      role="status"
      onClick={() => finish(false)}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) finish(false);
      }}
    >
      <div className="intro-lockup">
        <div className="impact" aria-hidden="true">
          {[
            [-1.35, -0.62],
            [-0.83, -1.22],
            [-0.31, -1.55],
            [0.62, -1.27],
            [1.18, -0.61],
            [1.54, -0.26],
            [-1.68, -0.09],
          ].map(([x, y], i) => (
            <span
              key={i}
              style={{
                "--x": x + "em",
                "--y": y + "em",
                "--size": ((i % 3) + 2) * 0.045 + "em",
              }}
            />
          ))}
        </div>
        <Brand />
      </div>
    </div>
  );
}
