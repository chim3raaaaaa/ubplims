import { NavLink } from "react-router-dom";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { NAV, NavGroup } from "@/config/nav";
import { badgesStore } from "@/store/badges";

function GroupHeader({ g, open, toggle }: { g: NavGroup; open: boolean; toggle: () => void }) {
  return (
    <button onClick={toggle} className="w-full text-[11px] tracking-wider font-semibold text-gray-500 dark:text-gray-400 px-3 pt-4 pb-2 flex items-center justify-between">
      <span>{g.title}</span><span className={`transition ${open ? "rotate-180" : ""}`}>▾</span>
    </button>
  );
}

function Item({ to, label, icon, badgeKey }: any) {
  const count = badgeKey ? badgesStore.get(badgeKey) : 0;
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `group flex items-center gap-2 rounded-xl px-3 py-2 my-0.5 transition
         hover:bg-gray-100 dark:hover:bg-gray-800
         ${isActive ? "bg-gray-100 dark:bg-gray-800 font-semibold ring-1 ring-gray-200 dark:ring-gray-700" : ""}`
      }>
      <span className="w-5 text-center">{icon}</span>
      <span className="flex-1 truncate">{label}</span>
      {badgeKey && count > 0 && (
        <span className="ml-2 text-[11px] leading-none px-1.5 py-0.5 rounded-md bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
          {count}
        </span>
      )}
    </NavLink>
  );
}

export default function Sidebar() {
  const [openMap, setOpenMap] = useLocalStorage<Record<string, boolean>>("lims-sidebar", {});
  return (
    <aside className="g-aside">
      <div className="px-2 py-3 overflow-y-auto h-full">
        {NAV.map((g) => {
          const open = openMap[g.id] ?? g.defaultOpen ?? true;
          return (
            <div key={g.id}>
              <GroupHeader g={g} open={open} toggle={() => setOpenMap({ ...openMap, [g.id]: !open })} />
              {open && <div role="group" className="px-1">{g.items.map((it) => <Item key={it.to} {...it} />)}</div>}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
