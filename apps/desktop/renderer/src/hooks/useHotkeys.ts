import { useEffect } from "react";
export function useHotkeys(map: Record<string, (e: KeyboardEvent)=>void>) {
  useEffect(() => {
    function onKey(e: KeyboardEvent){
      const k = `${e.ctrlKey?'Ctrl+':''}${e.altKey?'Alt+':''}${e.shiftKey?'Shift+':''}${e.key.toUpperCase()}`;
      if (map[k]) { e.preventDefault(); map[k](e); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [map]);
}

