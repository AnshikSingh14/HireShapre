import {
  LayoutDashboard,
  UserCheck,
  Bookmark,
  FileText,
  Calendar,
} from "lucide-react";
import DashboardLayout from "../../components/common/DashboardLayout";

const candidateLinks = [
  { to: "/candidate", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/candidate/profile", label: "Profile & Resume", icon: UserCheck },
  { to: "/candidate/applications", label: "My Applications", icon: FileText },
  { to: "/candidate/saved-jobs", label: "Saved Jobs", icon: Bookmark },
  { to: "/candidate/interviews", label: "Interviews", icon: Calendar },
];

const CandidateLayout = () => (
  <DashboardLayout title="Candidate Portal" links={candidateLinks} />
);

export default CandidateLayout;
