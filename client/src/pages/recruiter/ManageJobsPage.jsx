import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Plus, Users, Edit2, Trash2, Power } from "lucide-react";
import api from "../../services/api";
import { fetchRecruiterJobs } from "../../features/jobs/jobSlice";
import { useToast } from "../../context/ToastContext";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import ConfirmModal from "../../components/common/ConfirmModal";

const initialJobForm = {
  title: "",
  description: "",
  responsibilities: "",
  qualifications: "",
  jobType: "Full-Time",
  location: "",
  experienceLevel: "Fresher",
  salaryMin: "",
  salaryMax: "",
  requiredSkills: "",
  deadline: "",
  vacancyCount: 1,
};

const ManageJobsPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { recruiterJobs, loading } = useSelector((state) => state.jobs);

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [form, setForm] = useState(initialJobForm);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    dispatch(fetchRecruiterJobs());
  }, [dispatch]);

  const openCreateModal = () => {
    setEditingJobId(null);
    setForm(initialJobForm);
    setShowFormModal(true);
  };

  const openEditModal = (job) => {
    setEditingJobId(job._id);
    setForm({
      title: job.title,
      description: job.description,
      responsibilities: job.responsibilities || "",
      qualifications: job.qualifications || "",
      jobType: job.jobType,
      location: job.location,
      experienceLevel: job.experienceLevel,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      requiredSkills: (job.requiredSkills || []).join(", "),
      deadline: job.deadline ? job.deadline.slice(0, 10) : "",
      vacancyCount: job.vacancyCount,
    });
    setShowFormModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingJobId) {
        const { data } = await api.put(`/jobs/${editingJobId}`, form);
        showToast(data.message, "success");
      } else {
        const { data } = await api.post("/jobs", form);
        showToast(data.message, "success");
      }
      setShowFormModal(false);
      dispatch(fetchRecruiterJobs());
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to save job", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (job) => {
    try {
      const { data } = await api.patch(`/jobs/${job._id}/status`, {});
      showToast(data.message, "success");
      dispatch(fetchRecruiterJobs());
    } catch (error) {
      showToast(error.response?.data?.message || "Action failed", "error");
    }
  };

  const handleDelete = async () => {
    try {
      const { data } = await api.delete(`/jobs/${deleteId}`);
      showToast(data.message, "info");
      setDeleteId(null);
      dispatch(fetchRecruiterJobs());
    } catch (error) {
      showToast(error.response?.data?.message || "Delete failed", "error");
    }
  };

  if (loading) return <Loader text="Loading your job postings..." />;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="fw-bold mb-0">Manage Job Postings ({recruiterJobs.length})</h4>
        <button className="btn btn-primary btn-sm" onClick={openCreateModal}>
          <Plus size={16} className="me-1" /> Post New Job
        </button>
      </div>

      {recruiterJobs.length === 0 ? (
        <EmptyState
          title="No jobs posted yet"
          description="Ensure your company is approved by Admin, then publish your first job opening."
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {recruiterJobs.map((job) => (
            <div key={job._id} className="card border-0 shadow-sm">
              <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <h6 className="fw-bold mb-0">{job.title}</h6>
                    <StatusBadge status={job.status} />
                    <StatusBadge status={job.approvalStatus} />
                  </div>
                  <div className="text-muted small">
                    {job.location} &bull; {job.jobType} &bull; {job.vacancyCount}{" "}
                    vacancies &bull; Deadline:{" "}
                    {new Date(job.deadline).toLocaleDateString()}
                  </div>
                </div>

                <div className="d-flex flex-wrap gap-2">
                  <Link
                    to={`/recruiter/jobs/${job._id}/applicants`}
                    className="btn btn-sm btn-primary d-flex align-items-center gap-1"
                  >
                    <Users size={14} /> Applicants ({job.applicantCount || 0})
                  </Link>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => openEditModal(job)}
                    title="Edit Job"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-warning"
                    onClick={() => handleToggleStatus(job)}
                    title={job.status === "active" ? "Close Job" : "Reopen Job"}
                  >
                    <Power size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => setDeleteId(job._id)}
                    title="Delete Job"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Job Modal */}
      {showFormModal && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)", overflowY: "auto" }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <form onSubmit={handleSubmit} className="modal-content border-0 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  {editingJobId ? "Edit Job Posting" : "Post New Job"}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowFormModal(false)}
                ></button>
              </div>
              <div className="modal-body row g-3">
                <div className="col-md-8">
                  <label className="form-label small fw-semibold">Job Title</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Job Type</label>
                  <select
                    className="form-select"
                    value={form.jobType}
                    onChange={(e) => setForm({ ...form, jobType: e.target.value })}
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Internship">Internship</option>
                    <option value="Contract">Contract</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Location</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">
                    Experience Level
                  </label>
                  <select
                    className="form-select"
                    value={form.experienceLevel}
                    onChange={(e) =>
                      setForm({ ...form, experienceLevel: e.target.value })
                    }
                  >
                    <option value="Fresher">Fresher</option>
                    <option value="Junior (1-3 yrs)">Junior (1-3 yrs)</option>
                    <option value="Mid-Level (3-5 yrs)">Mid-Level (3-5 yrs)</option>
                    <option value="Senior (5+ yrs)">Senior (5+ yrs)</option>
                  </select>
                </div>

                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Min Salary</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    required
                    value={form.salaryMin}
                    onChange={(e) => setForm({ ...form, salaryMin: e.target.value })}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Max Salary</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    required
                    value={form.salaryMax}
                    onChange={(e) => setForm({ ...form, salaryMax: e.target.value })}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Vacancies</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    required
                    value={form.vacancyCount}
                    onChange={(e) =>
                      setForm({ ...form, vacancyCount: e.target.value })
                    }
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Deadline</label>
                  <input
                    type="date"
                    className="form-control"
                    required
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-semibold">
                    Required Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="React, Node.js, MongoDB"
                    value={form.requiredSkills}
                    onChange={(e) =>
                      setForm({ ...form, requiredSkills: e.target.value })
                    }
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-semibold">Job Description</label>
                  <textarea
                    rows="3"
                    className="form-control"
                    required
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Responsibilities</label>
                  <textarea
                    rows="2"
                    className="form-control"
                    value={form.responsibilities}
                    onChange={(e) =>
                      setForm({ ...form, responsibilities: e.target.value })
                    }
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Qualifications</label>
                  <textarea
                    rows="2"
                    className="form-control"
                    value={form.qualifications}
                    onChange={(e) =>
                      setForm({ ...form, qualifications: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setShowFormModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={saving}
                >
                  {saving ? "Saving..." : editingJobId ? "Update Job" : "Publish Job"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        show={Boolean(deleteId)}
        title="Delete Job Posting"
        message="Are you sure you want to delete this job? All associated applications will also be removed."
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};

export default ManageJobsPage;
