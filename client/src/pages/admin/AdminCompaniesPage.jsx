import { useEffect, useState } from "react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";

const AdminCompaniesPage = () => {
  const { showToast } = useToast();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("");

  const loadCompanies = () => {
    setLoading(true);
    api
      .get("/admin/companies", { params: { verificationStatus: filterStatus } })
      .then((res) => setCompanies(res.data.companies || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCompanies();
  }, [filterStatus]);

  const handleVerify = async (companyId, verificationStatus) => {
    try {
      const { data } = await api.patch(`/admin/companies/${companyId}/verify`, {
        verificationStatus,
      });
      showToast(data.message, "success");
      loadCompanies();
    } catch (error) {
      showToast(error.response?.data?.message || "Verification failed", "error");
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="fw-bold mb-0">Company Verification ({companies.length})</h4>
        <select
          className="form-select form-select-sm"
          style={{ width: "auto" }}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">All Companies</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <Loader text="Loading companies..." />
      ) : companies.length === 0 ? (
        <EmptyState title="No companies found" />
      ) : (
        <div className="d-flex flex-column gap-3">
          {companies.map((c) => (
            <div key={c._id} className="card border-0 shadow-sm">
              <div className="card-body d-flex flex-wrap justify-content-between align-items-start gap-3">
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <h6 className="fw-bold mb-0">{c.name}</h6>
                    <StatusBadge status={c.verificationStatus} />
                  </div>
                  <div className="text-muted small mb-1">
                    {c.industry} &bull; {c.location} &bull; Recruiter:{" "}
                    {c.recruiterId?.name} ({c.recruiterId?.email})
                  </div>
                  <p className="small text-secondary mb-0">{c.description}</p>
                </div>

                <div className="d-flex gap-2">
                  {c.verificationStatus !== "approved" && (
                    <button
                      className="btn btn-sm btn-success"
                      onClick={() => handleVerify(c._id, "approved")}
                    >
                      Approve
                    </button>
                  )}
                  {c.verificationStatus !== "rejected" && (
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleVerify(c._id, "rejected")}
                    >
                      Reject
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminCompaniesPage;
