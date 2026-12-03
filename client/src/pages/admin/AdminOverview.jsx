import { useEffect, useState } from "react";
import { Users, Building2, Briefcase, FileText, Flag } from "lucide-react";
import api from "../../services/api";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";

const AdminOverview = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/analytics")
      .then((res) => setAnalytics(res.data.analytics))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || !analytics) {
    return <Loader text="Loading platform analytics..." />;
  }

  return (
    <div className="d-flex flex-column gap-4">
      <h4 className="fw-bold mb-0">Platform Analytics</h4>

      <div className="row g-3">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center gap-3">
              <div className="p-3 rounded bg-primary bg-opacity-10 text-primary">
                <Users size={22} />
              </div>
              <div>
                <div className="text-muted small">Registered Users</div>
                <div className="fs-4 fw-bold">{analytics.totalUsers}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center gap-3">
              <div className="p-3 rounded bg-info bg-opacity-10 text-info">
                <Building2 size={22} />
              </div>
              <div>
                <div className="text-muted small">Companies (Pending)</div>
                <div className="fs-4 fw-bold">
                  {analytics.totalCompanies}{" "}
                  <span className="fs-6 text-warning">
                    ({analytics.pendingCompanies} pending)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center gap-3">
              <div className="p-3 rounded bg-success bg-opacity-10 text-success">
                <Briefcase size={22} />
              </div>
              <div>
                <div className="text-muted small">Active Jobs</div>
                <div className="fs-4 fw-bold">
                  {analytics.activeJobs} / {analytics.totalJobs}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center gap-3">
              <div className="p-3 rounded bg-secondary bg-opacity-10 text-secondary">
                <FileText size={22} />
              </div>
              <div>
                <div className="text-muted small">Total Applications &amp; Interviews</div>
                <div className="fs-5 fw-bold">
                  {analytics.totalApplications} Applications &bull;{" "}
                  {analytics.totalInterviews} Interviews
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center gap-3">
              <div className="p-3 rounded bg-danger bg-opacity-10 text-danger">
                <Flag size={22} />
              </div>
              <div>
                <div className="text-muted small">Pending Reports</div>
                <div className="fs-4 fw-bold">{analytics.pendingReports}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white fw-bold py-3">Users by Role</div>
            <div className="card-body">
              {analytics.usersByRole.length === 0 ? (
                <p className="text-muted small mb-0">No users registered yet.</p>
              ) : (
                analytics.usersByRole.map((item) => (
                  <div
                    key={item._id}
                    className="d-flex justify-content-between align-items-center py-2 border-bottom"
                  >
                    <span className="text-capitalize fw-semibold">{item._id}s</span>
                    <span className="badge bg-primary">{item.count}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white fw-bold py-3">
              Applications by Stage
            </div>
            <div className="card-body">
              {analytics.applicationsByStatus.length === 0 ? (
                <p className="text-muted small mb-0">No applications yet.</p>
              ) : (
                analytics.applicationsByStatus.map((item) => (
                  <div
                    key={item._id}
                    className="d-flex justify-content-between align-items-center py-2 border-bottom"
                  >
                    <StatusBadge status={item._id} />
                    <span className="fw-bold">{item.count}</span>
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

export default AdminOverview;
