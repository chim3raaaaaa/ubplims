import { useEffect, useState } from "react";
import Breadcrumbs from "@/components/genesis/Breadcrumbs";

export default function TopBar() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const v = localStorage.getItem("theme-dark") === "1";
    setDark(v);
    document.documentElement.classList.toggle("dark", v);
  }, []);

  function toggleTheme() {
    const v = !dark;
    setDark(v);
    localStorage.setItem("theme-dark", v ? "1" : "0");
    document.documentElement.classList.toggle("dark", v);
  }

  return (
    <header className="g-topbar">
      <div className="max-w-[1200px] mx-auto">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold">UBP LIMS — Genesis</div>
          <div className="flex items-center gap-2">
            <button className="g-btn-ghost rounded-full w-9 h-9 justify-center" onClick={toggleTheme} aria-label="Toggle theme">
              {dark ? "🌙" : "☀️"}
            </button>
            <div className="g-btn-ghost rounded-full w-9 h-9 justify-center" aria-label="Account">👤</div>
          </div>
        </div>
        <div className="mt-2">
          <Breadcrumbs />
        </div>
      </div>
    </header>
  );
}
