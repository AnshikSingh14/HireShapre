import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Search, Filter, RotateCcw } from "lucide-react";
import api from "../../services/api";
import { fetchJobs } from "../../features/jobs/jobSlice";
import { fetchSavedJobs, toggleSavedJob } from "../../features/candidate/candidateSlice";
import { useToast } from "../../context/ToastContext";
import JobCard from "../../components/common/JobCard";
import Pagination from "../../components/common/Pagination";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";

const JobsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const { jobs, pagination, loading } = useSelector((state) => state.jobs);
  const { user } = useSelector((state) => state.auth);
  const { savedJobs } = useSelector((state) => state.candidate);

  const [companies, setCompanies] = useState([]);
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    location: "",
    jobType: "",
    experienceLevel: "",
    companyId: "",
    minSalary: "",
    sort: "newest",
    page: 1,
  });

  useEffect(() => {
    api
      .get("/companies")
      .then((res) => setCompanies(res.data.companies || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user?.role === "candidate") {
      dispatch(fetchSavedJobs());
    }
  }, [user, dispatch]);

  useEffect(() => {
    dispatch(fetchJobs({ ...filters, limit: 9 }));
  }, [filters, dispatch]);

  const savedJobIds = useMemo(
    () => new Set(savedJobs.map((s) => s.jobId?._id)),
    [savedJobs]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value, page: 1 }));
  };

  const handleClearFilters = () => {
    setSearchParams({});
    setFilters({
      search: "",
      location: "",
      jobType: "",
      experienceLevel: "",
      companyId: "",
      minSalary: "",
      sort: "newest",
      page: 1,
    });
  };

  const handleToggleSave = async (jobId) => {
    const res = await dispatch(toggleSavedJob(jobId));
    if (toggleSavedJob.fulfilled.match(res)) {
      showToast(res.payload.message, "success");
      dispatch(fetchSavedJobs());
    } else {
      showToast(res.payload || "Could not update saved jobs", "error");
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h3 className="fw-bold mb-1">Browse Jobs</h3>
          <p className="text-muted small mb-0">
            Showing {jobs.length} of {pagination.totalJobs} active opportunities
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <label className="small text-muted mb-0">Sort by:</label>
          <select
            name="sort"
            className="form-select form-select-sm"
            style={{ width: "auto" }}
            value={filters.sort}
            onChange={handleChange}
          >
            <option value="newest">Recently Posted</option>
            <option value="salary_high">Highest Salary</option>
            <option value="deadline">Closing Soon</option>
          </select>
        </div>
      </div>

      {/* Filters Card */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className="fw-semibold d-flex align-items-center gap-1">
              <Filter size={16} /> Search &amp; Filters
            </span>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1"
              onClick={handleClearFilters}
            >
              <RotateCcw size={14} /> Clear Filters
            </button>
          </div>

          <div className="row g-3">
            <div className="col-md-4">
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-white">
                  <Search size={14} />
                </span>
                <input
                  type="text"
                  name="search"
                  className="form-control"
                  placeholder="Title, skill, or company..."
                  value={filters.search}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="col-md-2">
              <input
                type="text"
                name="location"
                className="form-control form-control-sm"
                placeholder="Location..."
                value={filters.location}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-2">
              <select
                name="jobType"
                className="form-select form-select-sm"
                value={filters.jobType}
                onChange={handleChange}
              >
                <option value="">All Job Types</option>
                <option value="Full-Time">Full-Time</option>
                <option value="Part-Time">Part-Time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
                <option value="Remote">Remote</option>
              </select>
            </div>

            <div className="col-md-2">
              <select
                name="experienceLevel"
                className="form-select form-select-sm"
                value={filters.experienceLevel}
                onChange={handleChange}
              >
                <option value="">All Experience</option>
                <option value="Fresher">Fresher</option>
                <option value="Junior (1-3 yrs)">Junior (1-3 yrs)</option>
                <option value="Mid-Level (3-5 yrs)">Mid-Level (3-5 yrs)</option>
                <option value="Senior (5+ yrs)">Senior (5+ yrs)</option>
              </select>
            </div>

            <div className="col-md-2">
              <input
                type="number"
                name="minSalary"
                className="form-control form-control-sm"
                placeholder="Min Salary"
                value={filters.minSalary}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-3">
              <select
                name="companyId"
                className="form-select form-select-sm"
                value={filters.companyId}
                onChange={handleChange}
              >
                <option value="">All Companies</option>
                {companies.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <Loader text="Searching jobs..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No matching jobs found"
          description="Try clearing or adjusting your search filters."
          action={
            <button className="btn btn-primary btn-sm" onClick={handleClearFilters}>
              Reset Filters
            </button>
          }
        />
      ) : (
        <>
          <div className="row g-4">
            {jobs.map((job) => (
              <div key={job._id} className="col-md-6 col-lg-4">
                <JobCard
                  job={job}
                  showSave={user?.role === "candidate"}
                  isSaved={savedJobIds.has(job._id)}
                  onToggleSave={handleToggleSave}
                />
              </div>
            ))}
          </div>

          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
          />
        </>
      )}
    </div>
  );
};

export default JobsPage;
