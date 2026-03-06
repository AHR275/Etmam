import { useState } from "react";
import { Sun, Moon } from "lucide-react";
export default function ThemeSwitch(){
    const [isDark,setIsDark]= useState(localStorage.getItem("isDark")===true?true:false)
    const toggleTheme = () => {
    setIsDark((v) => !v);
    localStorage.setItem("isDark", !isDark);

    if (isDark) document.documentElement.classList.remove("dark");
    if (!isDark) document.documentElement.classList.add("dark");
  };
  return(
                    <button
                  onClick={toggleTheme}
                  className="p-3 rounded-circle hover:bg-accent transition-colors"
                  
                >
                  {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
  )
}