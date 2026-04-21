import { createRoot } from "react-dom/client";
import { StrictMode } from 'react';
import App from "./app/App"; // Removed .tsx extension
import "./ui/langs/i18n"; // ✅ important
import "./ui/styles/index.css";

// import { createRoot } from 'react-dom/client';
const rootElement = document.getElementById('root');
console.log(localStorage.getItem("isDark")==='true')
rootElement.classList.add(localStorage.getItem("isDark")==='true' ?"dark":"light"); // add class here

const root = createRoot(rootElement);

root.render(
  <StrictMode>
    <App />
  </StrictMode>
);