import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  ShieldAlert,
} from "lucide-react";
import DashboardLayout from "../../components/common/DashboardLayout";

const adminLinks = [
  { to: "/admin", label: "Platform Analytics", icon: LayoutDashboard, end: true },
  { to: "/admin/users", label: "Manage Users", icon: Users },
  { to: "/admin/companies", label: "Company Verification", icon: Building2 },
  { to: "/admin/jobs", label: "Job Moderation", icon: Briefcase },
  { to: "/admin/reports", label: "Reports & Logs", icon: ShieldAlert },
];

const AdminLayout = () => (
  <DashboardLayout title="Admin Console" links={adminLinks} />
);

export default AdminLayout;
