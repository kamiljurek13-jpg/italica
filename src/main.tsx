import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { initAmplitude } from "./lib/amplitude";
import { loadConsent } from "./lib/consent";

if (loadConsent() === "granted") initAmplitude();

createRoot(document.getElementById("root")!).render(<App />);
