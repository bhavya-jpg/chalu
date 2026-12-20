import { createRoot } from "react-dom/client";
import "@fontsource-variable/noto-sans-devanagari";
import "@fontsource-variable/manrope";
import "@fontsource/tiro-devanagari-hindi/devanagari-400.css";
import "@fontsource-variable/fraunces";
import "./styles.css";
import { App } from "./App";
createRoot(document.getElementById("root")!).render(<App />);
