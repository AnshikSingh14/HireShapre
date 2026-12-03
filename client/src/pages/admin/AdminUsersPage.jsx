import { useEffect, useState } from "react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";
import DataTable from "../../components/common/DataTable";

const AdminUsersPage = () => {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: "", status: "", search: "" });

  const loadUsers = () => {
    setLoading(true);
    api
      .get("/admin/users", { params: filters })
      .then((res) => setUsers(res.data.users || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, [filters]);

  const handleStatusChange = async (userId, status) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}/status`, { status });
      showToast(data.message, "success");
      loadUsers();
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to update user", "error");
    }
  };

  const columns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    {
      key: "role",
      label: "Role",
      render: (row) => <span className="text-capitalize">{row.role}</span>,
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="d-flex gap-2">
          {row.status !== "active" && (
            <button
              className="btn btn-sm btn-outline-success"
              onClick={() => handleStatusChange(row._id, "active")}
            >
              Activate
            </button>
          )}
          {row.status !== "suspended" && (
            <button
              className="btn btn-sm btn-outline-danger"
              onClick={() => handleStatusChange(row._id, "suspended")}
            >
              Suspend
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <h4 className="fw-bold mb-3">Manage Users ({users.length})</h4>

      <div className="card border-0 shadow-sm mb-3">
        <div className="card-body row g-2">
          <div className="col-md-5">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Search name or email..."
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
            />
          </div>
          <div className="col-md-3">
            <select
              className="form-select form-select-sm"
              value={filters.role}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, role: e.target.value }))
              }
            >
              <option value="">All Roles</option>
              <option value="candidate">Candidate</option>
              <option value="recruiter">Recruiter</option>
            </select>
          </div>
          <div className="col-md-4">
            <select
              className="form-select form-select-sm"
              value={filters.status}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, status: e.target.value }))
              }
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="deactivated">Deactivated</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <Loader text="Loading users..." />
      ) : (
        <DataTable columns={columns} data={users} emptyMessage="No users found." />
      )}
    </div>
  );
};

export default AdminUsersPage;
