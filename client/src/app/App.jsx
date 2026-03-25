import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./AppRoutes";
import LangProvider from "../components/langs/langProvider";

export default function App() {
   const isDark = localStorage.getItem("isDark")==="true" || false
  return (
    <BrowserRouter>
      <LangProvider>
        

        <AppRoutes />
        
      </LangProvider>
    </BrowserRouter>
  );
}
