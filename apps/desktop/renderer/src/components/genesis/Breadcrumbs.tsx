import { useLocation, Link } from "react-router-dom";
import { NAV } from "@/config/nav";

export default function Breadcrumbs() {
  const location = useLocation();
  
  // Build breadcrumb path from NAV config
  const crumbs: { label: string; path: string }[] = [];
  
  // Find current route in NAV structure
  for (const group of NAV) {
    for (const item of group.items) {
      if (location.pathname === item.to || location.pathname.startsWith(item.to + "/")) {
        crumbs.push({ label: group.title, path: "#" }); // Group title (non-clickable)
        crumbs.push({ label: item.label, path: item.to });
        
        // If current path is deeper than the nav item, add remaining segments
        if (location.pathname !== item.to) {
          const remaining = location.pathname.slice(item.to.length).split("/").filter(Boolean);
          remaining.forEach((segment, idx) => {
            const path = item.to + "/" + remaining.slice(0, idx + 1).join("/");
            const label = segment
              .split("-")
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(" ");
            crumbs.push({ label, path });
          });
        }
        break;
      }
    }
    if (crumbs.length > 0) break;
  }
  
  // Fallback: if no match found, parse pathname directly
  if (crumbs.length === 0) {
    const pathnames = location.pathname.split("/").filter((x) => x);
    if (pathnames.length === 0) return null;
    
    crumbs.push({ label: "Home", path: "/" });
    pathnames.forEach((name, index) => {
      const routeTo = `/${pathnames.slice(0, index + 1).join("/")}`;
      const label = name
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
      crumbs.push({ label, path: routeTo });
    });
  }

  return (
    <nav className="flex items-center gap-1 text-xs g-muted">
      <Link to="/" className="hover:underline">
        Home
      </Link>
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1;
        return (
          <span key={crumb.path} className="flex items-center gap-1">
            <span>/</span>
            {isLast || crumb.path === "#" ? (
              <span className="font-medium">{crumb.label}</span>
            ) : (
              <Link to={crumb.path} className="hover:underline">
                {crumb.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
