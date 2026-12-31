import React from "react";
import ReactDOM from "react-dom/client";
import App from "./full/App";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "./index.css";
import "./controls.css";
import "./motion.css";
import "./settings.css";
import { followMotion } from "./lib/look";
import { followTitleBar } from "./lib/titlebar";

followTitleBar();
followMotion();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
