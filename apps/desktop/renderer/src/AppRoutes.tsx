import { Route, Routes, Navigate } from "react-router-dom";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import TestCalendar from "@/pages/TestCalendar";
import Notifications from "@/pages/Notifications";
import MemoInbox from "@/pages/MemoInbox";
import Memos from "@/pages/Memos";
import Results from "@/pages/Results";
import Reports from "@/pages/Reports";
import ReportDesigner from "@/pages/ReportDesigner";
import Modules from "@/pages/Modules";
import DataHub from "@/pages/DataHub";
import ReferenceData from "@/pages/ReferenceData";
import MixDesigns from "@/pages/MixDesigns";
import Analytics from "@/pages/Analytics";
import Users from "@/pages/Users";
import Settings from "@/pages/Settings";
import Diagnostics from "@/pages/Diagnostics";
import BackupCenter from "@/pages/BackupCenter";
import AuditTrail from "@/pages/AuditTrail";

export default function AppRoutes(){
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/test-calendar" element={<TestCalendar />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/memos/inbox" element={<MemoInbox />} />
        <Route path="/memos" element={<Memos />} />
        <Route path="/results" element={<Results />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/reports/designer" element={<ReportDesigner />} />
        <Route path="/modules" element={<Modules />} />
        <Route path="/data-hub" element={<DataHub />} />
        <Route path="/reference-data" element={<ReferenceData />} />
        <Route path="/mix-designs" element={<MixDesigns />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/users" element={<Users />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/diagnostics" element={<Diagnostics />} />
        <Route path="/backup-center" element={<BackupCenter />} />
        <Route path="/audit-trail" element={<AuditTrail />} />
      </Route>
    </Routes>
  );
}
