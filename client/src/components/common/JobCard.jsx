import { Link } from "react-router-dom";
import { MapPin, Briefcase, IndianRupee, Clock, Bookmark } from "lucide-react";
import { getFileUrl } from "../../services/api";

const JobCard = ({ job, isSaved = false, onToggleSave, showSave = false }) => {
  const company = job.companyId || {};

  return (
    <div className="card h-100 border-0 shadow-sm">
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
          <div className="d-flex align-items-center gap-3">
            {company.logo ? (
              <img
                src={getFileUrl(company.logo)}
                alt={company.name}
                className="rounded border object-fit-cover"
                style={{ width: "46px", height: "46px" }}
              />
            ) : (
              <div
                className="rounded bg-primary bg-opacity-10 text-primary fw-bold d-flex align-items-center justify-content-center"
                style={{ width: "46px", height: "46px" }}
              >
                {(company.name || "C").charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h6 className="fw-bold mb-0">{job.title}</h6>
              <Link
                to={`/companies/${company._id}`}
                className="text-muted small text-decoration-none"
              >
                {company.name || "Company"}
              </Link>
            </div>
          </div>

          {showSave && (
            <button
              type="button"
              className={`btn btn-sm ${
                isSaved ? "btn-primary" : "btn-outline-secondary"
              }`}
              onClick={() => onToggleSave(job._id)}
              title={isSaved ? "Remove from saved" : "Save job"}
            >
              <Bookmark size={15} />
            </button>
          )}
        </div>

        <div className="d-flex flex-wrap gap-2 text-muted small mb-3">
          <span className="d-flex align-items-center gap-1">
            <MapPin size={14} /> {job.location}
          </span>
          <span className="d-flex align-items-center gap-1">
            <Briefcase size={14} /> {job.jobType}
          </span>
          <span className="d-flex align-items-center gap-1">
            <IndianRupee size={14} /> {job.salaryMin?.toLocaleString()} -{" "}
            {job.salaryMax?.toLocaleString()}
          </span>
        </div>

        <div className="d-flex flex-wrap gap-1 mb-3">
          {(job.requiredSkills || []).slice(0, 4).map((skill, index) => (
            <span key={index} className="badge bg-light text-dark border">
              {skill}
            </span>
          ))}
        </div>

        <div className="mt-auto d-flex justify-content-between align-items-center pt-2 border-top">
          <small className="text-muted d-flex align-items-center gap-1">
            <Clock size={13} />
            Due {new Date(job.deadline).toLocaleDateString()}
          </small>
          <Link to={`/jobs/${job._id}`} className="btn btn-sm btn-outline-primary">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default JobCard;
