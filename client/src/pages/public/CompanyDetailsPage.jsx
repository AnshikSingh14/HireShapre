import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { MapPin, Globe, Building2, ArrowLeft } from "lucide-react";
import api, { getFileUrl } from "../../services/api";
import Loader from "../../components/common/Loader";
import JobCard from "../../components/common/JobCard";
import EmptyState from "../../components/common/EmptyState";

const CompanyDetailsPage = () => {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/companies/${id}`)
      .then((res) => {
        setCompany(res.data.company);
        setJobs(res.data.jobs || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader text="Loading company profile..." />;
  if (!company) {
    return (
      <div className="container py-5">
        <EmptyState title="Company not found" />
      </div>
    );
  }

  return (
    <div className="container py-4">
      <Link to="/jobs" className="btn btn-link text-decoration-none ps-0 mb-3">
        <ArrowLeft size={16} className="me-1" /> Back to Jobs
      </Link>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
            {company.logo ? (
              <img
                src={getFileUrl(company.logo)}
                alt={company.name}
                className="rounded border object-fit-cover"
                style={{ width: "72px", height: "72px" }}
              />
            ) : (
              <div
                className="rounded bg-primary bg-opacity-10 text-primary fw-bold fs-3 d-flex align-items-center justify-content-center"
                style={{ width: "72px", height: "72px" }}
              >
                {company.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h3 className="fw-bold mb-1">{company.name}</h3>
              <div className="d-flex flex-wrap gap-3 text-muted small">
                <span className="d-flex align-items-center gap-1">
                  <Building2 size={15} /> {company.industry}
                </span>
                <span className="d-flex align-items-center gap-1">
                  <MapPin size={15} /> {company.location}
                </span>
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="d-flex align-items-center gap-1 text-decoration-none"
                  >
                    <Globe size={15} /> Website
                  </a>
                )}
              </div>
            </div>
          </div>
          <p className="text-secondary mb-0">{company.description}</p>
        </div>
      </div>

      <h5 className="fw-bold mb-3">Open Positions at {company.name} ({jobs.length})</h5>
      {jobs.length === 0 ? (
        <EmptyState title="No active job openings at this company right now." />
      ) : (
        <div className="row g-4">
          {jobs.map((job) => (
            <div key={job._id} className="col-md-6 col-lg-4">
              <JobCard job={{ ...job, companyId: company }} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CompanyDetailsPage;
