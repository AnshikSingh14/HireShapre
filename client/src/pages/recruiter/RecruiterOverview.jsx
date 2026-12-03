import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Users, CheckCircle, Calendar } from "lucide-react";
import api from "../../services/api";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";

const RecruiterOverview = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/recruiter/stats")
      .then((res) => setStats(res.data.stats))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || !stats) return <Loader text="Loading recruitment statistics..." />;

  const statusEntries = Object.entries(stats.statusCounts || {});

  return (
    <div className="d-flex flex-column gap-4">
      {/* Company Verification Notice */}
      {!stats.company ? (
        <div className="alert alert-warning d-flex justify-content-between align-items-center mb-0">
          <div>
            <strong>Complete Your Company Setup:</strong> Register your company profile
            before posting jobs.
          </div>
          <Link to="/recruiter/company" className="btn btn-sm btn-warning">
            Setup Company
          </Link>
        </div>
      ) : stats.company.verificationStatus !== "approved" ? (
        <div className="alert alert-info mb-0">
          Your company <strong>{stats.company.name}</strong> is currently{" "}
          <StatusBadge status={stats.company.verificationStatus} />. You can post jobs
          once an administrator approves your company.
        </div>
      ) : null}

      {/* Top Metrics */}
      <div className="row g-3">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small mb-1 d-flex align-items-center gap-1">
                <Briefcase size={15} /> Active Jobs
              </div>
              <div className="fs-3 fw-bold">{stats.activeJobsCount}</div>
              <small className="text-muted">of {stats.totalJobsCount} total</small>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small mb-1 d-flex align-items-center gap-1">
                <Users size={15} /> Total Applicants
              </div>
              <div className="fs-3 fw-bold">{stats.totalApplications}</div>
              <small className="text-muted">across your jobs</small>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small mb-1 d-flex align-items-center gap-1">
                <Calendar size={15} /> Upcoming Interviews
              </div>
              <div className="fs-3 fw-bold">{stats.upcomingInterviews.length}</div>
              <small className="text-muted">scheduled</small>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small mb-1 d-flex align-items-center gap-1">
                <CheckCircle size={15} /> Selected / Hired
              </div>
              <div className="fs-3 fw-bold text-success">{stats.hiredCount}</div>
              <small className="text-muted">finalized hires</small>
            </div>
          </div>
        </div>
      </div>

      {/* Pipeline Breakdown */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white fw-bold py-3">
          Applications by Recruitment Stage
        </div>
        <div className="card-body">
          <div className="row g-3">
            {statusEntries.map(([stage, count]) => (
              <div key={stage} className="col-6 col-md-4">
                <div className="p-3 rounded border bg-light d-flex justify-content-between align-items-center">
                  <StatusBadge status={stage} />
                  <span className="fw-bold fs-5">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Jobs & Upcoming Interviews */}
      <div className="row g-4">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
              <span className="fw-bold">Recent Job Postings</span>
              <Link to="/recruiter/jobs" className="small text-decoration-none">
                Manage Jobs
              </Link>
            </div>
            <div className="list-group list-group-flush">
              {stats.recentJobs.length === 0 ? (
                <div className="p-4 text-center text-muted small">
                  No jobs posted yet.
                </div>
              ) : (
                stats.recentJobs.map((job) => (
                  <Link
                    key={job._id}
                    to={`/recruiter/jobs/${job._id}/applicants`}
                    className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <div className="fw-semibold">{job.title}</div>
                      <small className="text-muted">
                        {job.applicantCount} applicants
                      </small>
                    </div>
                    <StatusBadge status={job.status} />
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
              <span className="fw-bold">Activity History</span>
            </div>
            <div className="list-group list-group-flush">
              {stats.recentLogs.length === 0 ? (
                <div className="p-4 text-center text-muted small">
                  No recent activity.
                </div>
              ) : (
                stats.recentLogs.map((log) => (
                  <div key={log._id} className="list-group-item small">
                    <div className="fw-semibold">{log.details || log.action}</div>
                    <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecruiterOverview;
