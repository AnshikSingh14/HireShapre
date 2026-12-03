import { useEffect, useState } from "react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";

const AdminReportsPage = () => {
  const { showToast } = useToast();
  const [reports, setReports] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    Promise.all([api.get("/admin/reports"), api.get("/admin/logs")])
      .then(([repRes, logRes]) => {
        setReports(repRes.data.reports || []);
        setLogs(logRes.data.logs || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateReport = async (id, status) => {
    try {
      const { data } = await api.patch(`/admin/reports/${id}`, { status });
      showToast(data.message, "success");
      loadData();
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to update report", "error");
    }
  };

  if (loading) return <Loader text="Loading reports and activity logs..." />;

  return (
    <div className="d-flex flex-column gap-4">
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white fw-bold py-3">
          Reported Jobs &amp; Users ({reports.length})
        </div>
        <div className="card-body">
          {reports.length === 0 ? (
            <p className="text-muted small mb-0">No reports submitted.</p>
          ) : (
            reports.map((r) => (
              <div
                key={r._id}
                className="border rounded p-3 mb-2 d-flex flex-wrap justify-content-between align-items-center gap-2"
              >
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <span className="fw-bold text-capitalize">
                      {r.targetType} Report: {r.reason}
                    </span>
                    <StatusBadge status={r.status} />
                  </div>
                  <div className="small text-muted">
                    Reported by {r.reportedBy?.name} ({r.reportedBy?.email}) &bull;{" "}
                    {new Date(r.createdAt).toLocaleString()}
                  </div>
                  {r.details && <div className="small mt-1">{r.details}</div>}
                </div>

                {r.status === "pending" && (
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-sm btn-success"
                      onClick={() => handleUpdateReport(r._id, "reviewed")}
                    >
                      Mark Reviewed
                    </button>
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => handleUpdateReport(r._id, "dismissed")}
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white fw-bold py-3">
          Recent Platform Activity Logs
        </div>
        <div className="list-group list-group-flush">
          {logs.length === 0 ? (
            <div className="p-3 text-muted small">No activity logs yet.</div>
          ) : (
            logs.map((log) => (
              <div key={log._id} className="list-group-item small">
                <div className="d-flex justify-content-between">
                  <span className="fw-semibold">
                    [{log.action}] {log.details}
                  </span>
                  <span className="text-muted">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="text-muted">
                  By: {log.userId?.name || "User"} ({log.userId?.role || ""})
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminReportsPage;
