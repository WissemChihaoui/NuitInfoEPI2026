import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/orbitron/700.css";
import "@fontsource/orbitron/900.css";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/600.css";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
