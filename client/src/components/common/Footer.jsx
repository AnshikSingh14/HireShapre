import { Briefcase } from "lucide-react";

const Footer = () => (
  <footer className="bg-dark text-light py-4 mt-auto">
    <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
      <div className="d-flex align-items-center gap-2">
        <Briefcase size={18} className="text-info" />
        <span className="fw-semibold">HireSphere</span>
        <span className="text-secondary small">Applicant Tracking System</span>
      </div>
      <div className="text-secondary small">
        &copy; {new Date().getFullYear()} HireSphere MERN Recruitment Platform
      </div>
    </div>
  </footer>
);

export default Footer;
