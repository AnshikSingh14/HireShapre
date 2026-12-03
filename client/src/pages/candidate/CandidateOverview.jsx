import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FileText, Bookmark, Calendar, Award } from "lucide-react";
import { fetchCandidateDashboard } from "../../features/candidate/candidateSlice";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";

const CandidateOverview = () => {
  const dispatch = useDispatch();
  const { dashboard, loading } = useSelector((state) => state.candidate);

  useEffect(() => {
    dispatch(fetchCandidateDashboard());
  }, [dispatch]);

  if (loading || !dashboard) {
    return <Loader text="Loading candidate dashboard..." />;
  }

  return (
    <div className="d-flex flex-column gap-4">
      {/* Profile Completion Banner */}
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div>
              <h5 className="fw-bold mb-0">Profile Completion</h5>
              <small className="text-muted">
                Complete your profile and upload a PDF resume to stand out to recruiters.
              </small>
            </div>
            <span className="fw-bold text-primary fs-5">
              {dashboard.completionPercentage}%
            </span>
          </div>
          <div className="progress mb-3" style={{ height: "10px" }}>
            <div
              className="progress-bar bg-primary"
              style={{ width: `${dashboard.completionPercentage}%` }}
            />
          </div>
          <Link to="/candidate/profile" className="btn btn-sm btn-outline-primary">
            Update Profile &amp; Resume
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="row g-3">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center gap-3">
              <div className="p-3 rounded bg-primary bg-opacity-10 text-primary">
                <FileText size={22} />
              </div>
              <div>
                <div className="text-muted small">Total Applications</div>
                <div className="fs-4 fw-bold">{dashboard.totalApplications}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center gap-3">
              <div className="p-3 rounded bg-info bg-opacity-10 text-info">
                <Bookmark size={22} />
              </div>
              <div>
                <div className="text-muted small">Saved Jobs</div>
                <div className="fs-4 fw-bold">{dashboard.savedJobsCount}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center gap-3">
              <div className="p-3 rounded bg-warning bg-opacity-10 text-warning">
                <Calendar size={22} />
              </div>
              <div>
                <div className="text-muted small">Upcoming Interviews</div>
                <div className="fs-4 fw-bold">{dashboard.upcomingInterviewsCount}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Applications */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
          <span className="fw-bold">Recent Applications</span>
          <Link to="/candidate/applications" className="small text-decoration-none">
            View All
          </Link>
        </div>
        <div className="card-body p-0">
          {dashboard.recentApplications.length === 0 ? (
            <div className="p-4 text-center text-muted small">
              You haven&apos;t applied to any jobs yet.{" "}
              <Link to="/jobs">Browse jobs</Link>
            </div>
          ) : (
            <div className="list-group list-group-flush">
              {dashboard.recentApplications.map((app) => (
                <div
                  key={app._id}
                  className="list-group-item d-flex justify-content-between align-items-center"
                >
                  <div>
                    <div className="fw-semibold">{app.jobId?.title || "Job"}</div>
                    <small className="text-muted">
                      {app.jobId?.companyId?.name} &bull; Applied{" "}
                      {new Date(app.appliedAt).toLocaleDateString()}
                    </small>
                  </div>
                  <StatusBadge status={app.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Interviews */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
          <span className="fw-bold d-flex align-items-center gap-2">
            <Award size={18} className="text-primary" /> Upcoming Interviews
          </span>
          <Link to="/candidate/interviews" className="small text-decoration-none">
            View All
          </Link>
        </div>
        <div className="card-body p-0">
          {dashboard.upcomingInterviews.length === 0 ? (
            <div className="p-4 text-center text-muted small">
              No upcoming interviews scheduled.
            </div>
          ) : (
            <div className="list-group list-group-flush">
              {dashboard.upcomingInterviews.map((iv) => (
                <div
                  key={iv._id}
                  className="list-group-item d-flex justify-content-between align-items-center"
                >
                  <div>
                    <div className="fw-semibold">
                      {iv.jobId?.title} ({iv.roundTitle})
                    </div>
                    <small className="text-muted">
                      {new Date(iv.date).toLocaleDateString()} at {iv.time} &bull;{" "}
                      {iv.interviewType}
                    </small>
                  </div>
                  <StatusBadge status={iv.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CandidateOverview;
