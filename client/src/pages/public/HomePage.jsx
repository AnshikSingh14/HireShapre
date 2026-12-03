import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Search, Briefcase, Users, CheckCircle, ArrowRight } from "lucide-react";
import { fetchJobs } from "../../features/jobs/jobSlice";
import JobCard from "../../components/common/JobCard";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";

const HomePage = () => {
  const [keyword, setKeyword] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { jobs, loading } = useSelector((state) => state.jobs);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchJobs({ limit: 6, page: 1 }));
  }, [dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/jobs?search=${encodeURIComponent(keyword.trim())}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-dark text-white py-5">
        <div className="container py-4">
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <span className="badge bg-info text-dark mb-3 px-3 py-2">
                Applicant Tracking &amp; Recruitment Platform
              </span>
              <h1 className="display-5 fw-bold mb-3">
                Connect Top Talent with Great Companies on HireSphere
              </h1>
              <p className="lead text-light opacity-75 mb-4">
                Search verified openings, track every application stage, schedule
                interviews, and collaborate seamlessly from application to offer.
              </p>

              <form onSubmit={handleSearch} className="d-flex gap-2 mb-3">
                <div className="input-group input-group-lg">
                  <span className="input-group-text bg-white border-0">
                    <Search size={18} className="text-muted" />
                  </span>
                  <input
                    type="text"
                    className="form-control border-0"
                    placeholder="Search job title, skill, or company..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                  />
                  <button type="submit" className="btn btn-info fw-semibold px-4">
                    Find Jobs
                  </button>
                </div>
              </form>

              <div className="d-flex flex-wrap gap-2">
                {!user && (
                  <>
                    <Link to="/register" className="btn btn-outline-light btn-sm">
                      Register as Candidate or Recruiter
                    </Link>
                  </>
                )}
                <Link to="/jobs" className="btn btn-link text-info btn-sm text-decoration-none">
                  Explore all active jobs <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="card bg-secondary bg-opacity-25 border-secondary text-white p-4">
                <h5 className="fw-bold mb-3">Complete Hiring Lifecycle</h5>
                <div className="d-flex align-items-start gap-3 mb-3">
                  <Briefcase className="text-info flex-shrink-0 mt-1" size={20} />
                  <div>
                    <div className="fw-semibold">For Candidates</div>
                    <small className="text-light opacity-75">
                      Build a rich profile, upload your PDF resume, save jobs, and track
                      interview feedback.
                    </small>
                  </div>
                </div>
                <div className="d-flex align-items-start gap-3 mb-3">
                  <Users className="text-info flex-shrink-0 mt-1" size={20} />
                  <div>
                    <div className="fw-semibold">For Recruiters</div>
                    <small className="text-light opacity-75">
                      Post openings, filter applicants, schedule interview rounds, and
                      score candidates.
                    </small>
                  </div>
                </div>
                <div className="d-flex align-items-start gap-3">
                  <CheckCircle className="text-info flex-shrink-0 mt-1" size={20} />
                  <div>
                    <div className="fw-semibold">Admin Governance</div>
                    <small className="text-light opacity-75">
                      Verify companies, moderate postings, and monitor platform analytics.
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Jobs from MongoDB */}
      <section className="container py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 className="fw-bold mb-1">Latest Job Openings</h3>
            <p className="text-muted small mb-0">
              Live verified positions fetched directly from companies
            </p>
          </div>
          <Link to="/jobs" className="btn btn-outline-primary btn-sm">
            View All Jobs
          </Link>
        </div>

        {loading ? (
          <Loader text="Loading latest jobs..." />
        ) : jobs.length === 0 ? (
          <EmptyState
            title="No job openings published yet"
            description="Recruiters can register, verify their company, and publish open positions."
          />
        ) : (
          <div className="row g-4">
            {jobs.map((job) => (
              <div key={job._id} className="col-md-6 col-lg-4">
                <JobCard job={job} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
