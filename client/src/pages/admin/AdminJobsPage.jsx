import { useEffect, useState } from "react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";
import DataTable from "../../components/common/DataTable";

const AdminJobsPage = () => {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadJobs = () => {
    setLoading(true);
    api
      .get("/admin/jobs")
      .then((res) => setJobs(res.data.jobs || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleModerate = async (jobId, approvalStatus) => {
    try {
      const { data } = await api.patch(`/admin/jobs/${jobId}/moderate`, {
        approvalStatus,
      });
      showToast(data.message, "success");
      loadJobs();
    } catch (error) {
      showToast(error.response?.data?.message || "Moderation failed", "error");
    }
  };

  const handleDelete = async (jobId) => {
    try {
      const { data } = await api.delete(`/jobs/${jobId}`);
      showToast(data.message, "info");
      loadJobs();
    } catch (error) {
      showToast(error.response?.data?.message || "Delete failed", "error");
    }
  };

  const columns = [
    { key: "title", label: "Job Title" },
    {
      key: "company",
      label: "Company",
      render: (row) => row.companyId?.name || "N/A",
    },
    {
      key: "status",
      label: "Job Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "approvalStatus",
      label: "Moderation",
      render: (row) => <StatusBadge status={row.approvalStatus} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="d-flex gap-2">
          {row.approvalStatus !== "approved" && (
            <button
              className="btn btn-sm btn-outline-success"
              onClick={() => handleModerate(row._id, "approved")}
            >
              Approve
            </button>
          )}
          {row.approvalStatus !== "rejected" && (
            <button
              className="btn btn-sm btn-outline-warning"
              onClick={() => handleModerate(row._id, "rejected")}
            >
              Reject
            </button>
          )}
          <button
            className="btn btn-sm btn-outline-danger"
            onClick={() => handleDelete(row._id)}
          >
            Remove
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <h4 className="fw-bold mb-3">Job Moderation ({jobs.length})</h4>
      {loading ? (
        <Loader text="Loading jobs..." />
      ) : (
        <DataTable columns={columns} data={jobs} emptyMessage="No job postings found." />
      )}
    </div>
  );
};

export default AdminJobsPage;
