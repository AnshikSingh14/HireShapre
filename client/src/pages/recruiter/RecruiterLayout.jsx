import {
  LayoutDashboard,
  Building2,
  Briefcase,
  Calendar,
} from "lucide-react";
import DashboardLayout from "../../components/common/DashboardLayout";

const recruiterLinks = [
  { to: "/recruiter", label: "Overview & Analytics", icon: LayoutDashboard, end: true },
  { to: "/recruiter/company", label: "Company Profile", icon: Building2 },
  { to: "/recruiter/jobs", label: "Manage Jobs", icon: Briefcase },
  { to: "/recruiter/interviews", label: "Interviews & Feedback", icon: Calendar },
];

const RecruiterLayout = () => (
  <DashboardLayout title="Recruiter Portal" links={recruiterLinks} />
);

export default RecruiterLayout;
