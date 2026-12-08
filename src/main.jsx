import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import AnalyticsBootstrap from "./components/AnalyticsBootstrap.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AnalyticsBootstrap />
    <App />
  </StrictMode>
);
