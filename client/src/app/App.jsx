import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./AppRoutes";
import LangProvider from "../components/langProvider";

export default function App() {
  return (
    <BrowserRouter>
      <LangProvider>

        <AppRoutes />
      </LangProvider>
    </BrowserRouter>
  );
}
