import { ReactNode } from "react";

export type NavItem = { label: string; to: string; icon?: ReactNode; badgeKey?: keyof typeof BADGES; };
export type NavGroup = { id: string; title: string; defaultOpen?: boolean; items: NavItem[]; };

export const BADGES = {
  inbox: 2,   // example, wire to real counts later
  alerts: 0,
};

export const NAV: NavGroup[] = [
  {
    id: "main", title: "MAIN", defaultOpen: true,
    items: [
      { label: "Dashboard", to: "/dashboard" },
      { label: "Test Calendar", to: "/test-calendar" },
      { label: "Notifications", to: "/notifications", badgeKey: "alerts" },
      { label: "Memo Inbox", to: "/memos/inbox", badgeKey: "inbox" },
      { label: "Memo Management", to: "/memos" },
      { label: "Test Result Manager", to: "/results" },
      { label: "Generate Reports", to: "/reports" },
      { label: "Report Designer", to: "/reports/designer" },
    ]
  },
  {
    id: "resources", title: "RESOURCES", defaultOpen: true,
    items: [
      { label: "Test Modules", to: "/modules" },
      { label: "Advanced Data Hub", to: "/data-hub" },
      { label: "Reference Data Manager", to: "/reference-data" },
      { label: "Mix Design Manager", to: "/mix-designs" },
    ]
  },
  {
    id: "insights", title: "INSIGHTS", defaultOpen: true,
    items: [
      { label: "Analytics", to: "/analytics" },
    ]
  },
  {
    id: "admin", title: "ADMIN", defaultOpen: true,
    items: [
      { label: "Users & Roles", to: "/users" },
      { label: "Settings", to: "/settings" },
      { label: "Diagnostics", to: "/diagnostics" },
      { label: "Backup Center", to: "/backup-center" },
      { label: "Audit Trail", to: "/audit-trail" },
    ]
  },
];
