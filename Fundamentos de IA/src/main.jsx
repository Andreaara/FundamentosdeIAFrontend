import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Pantalla from "./pantalla.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Pantalla />
  </StrictMode>
);