import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./AppRoutes";
import LangProvider from "../components/langs/langProvider";

export default function App() {
  const routerBasename =
    import.meta.env.BASE_URL === "/"
      ? undefined
      : import.meta.env.BASE_URL.replace(/\/$/, "");

  return (
    <BrowserRouter basename={routerBasename}>
      <LangProvider>
        <AppRoutes />
        <div id="portal-root" />
      </LangProvider>
    </BrowserRouter>
  );
}
