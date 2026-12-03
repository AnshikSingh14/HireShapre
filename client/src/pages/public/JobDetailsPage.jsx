import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  MapPin,
  Briefcase,
  IndianRupee,
  Calendar,
  Users,
  Flag,
  Bookmark,
  Send,
  ArrowLeft,
} from "lucide-react";
import api, { getFileUrl } from "../../services/api";
import { fetchJobById } from "../../features/jobs/jobSlice";
import {
  fetchCandidateProfile,
  fetchSavedJobs,
  toggleSavedJob,
} from "../../features/candidate/candidateSlice";
import { useToast } from "../../context/ToastContext";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";

const JobDetailsPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const { selectedJob: job, loading } = useSelector((state) => state.jobs);
  const { user } = useSelector((state) => state.auth);
  const { profile, savedJobs } = useSelector((state) => state.candidate);

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [resumeChoice, setResumeChoice] = useState("saved");
  const [newResumeFile, setNewResumeFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportDetails, setReportDetails] = useState("");

  useEffect(() => {
    dispatch(fetchJobById(id));
    if (user?.role === "candidate") {
      dispatch(fetchCandidateProfile());
      dispatch(fetchSavedJobs());
    }
  }, [id, user, dispatch]);

  const isSaved = savedJobs.some((s) => s.jobId?._id === id);

  const handleToggleSave = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    const res = await dispatch(toggleSavedJob(id));
    if (toggleSavedJob.fulfilled.match(res)) {
      showToast(res.payload.message, "success");
      dispatch(fetchSavedJobs());
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("jobId", job._id);
      formData.append("coverLetter", coverLetter);

      if (resumeChoice === "new") {
        if (!newResumeFile) {
          showToast("Please select a PDF resume file.", "error");
          setSubmitting(false);
          return;
        }
        formData.append("resume", newResumeFile);
        formData.append("useSavedResume", "false");
      } else {
        formData.append("useSavedResume", "true");
      }

      const { data } = await api.post("/applications", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      showToast(data.message, "success");
      setShowApplyModal(false);
      setCoverLetter("");
      dispatch(fetchJobById(id));
    } catch (error) {
      showToast(
        error.response?.data?.message || "Failed to submit application",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/reports", {
        targetType: "job",
        targetId: job._id,
        reason: reportReason,
        details: reportDetails,
      });
      showToast(data.message, "success");
      setShowReportModal(false);
      setReportReason("");
      setReportDetails("");
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to submit report", "error");
    }
  };

  if (loading || !job) {
    return <Loader text="Loading job details..." />;
  }

  const company = job.companyId || {};
  const isExpired = new Date(job.deadline) < new Date();
  const canApply = job.status === "active" && !isExpired;

  return (
    <div className="container py-4">
      <Link to="/jobs" className="btn btn-link text-decoration-none ps-0 mb-3">
        <ArrowLeft size={16} className="me-1" /> Back to Jobs
      </Link>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
                <div className="d-flex align-items-center gap-3">
                  {company.logo ? (
                    <img
                      src={getFileUrl(company.logo)}
                      alt={company.name}
                      className="rounded border object-fit-cover"
                      style={{ width: "60px", height: "60px" }}
                    />
                  ) : (
                    <div
                      className="rounded bg-primary bg-opacity-10 text-primary fw-bold fs-4 d-flex align-items-center justify-content-center"
                      style={{ width: "60px", height: "60px" }}
                    >
                      {(company.name || "C").charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h3 className="fw-bold mb-1">{job.title}</h3>
                    <Link
                      to={`/companies/${company._id}`}
                      className="text-decoration-none fw-semibold"
                    >
                      {company.name}
                    </Link>
                  </div>
                </div>
                <StatusBadge status={isExpired ? "closed" : job.status} />
              </div>

              <div className="d-flex flex-wrap gap-3 text-muted small mb-4 pb-3 border-bottom">
                <span className="d-flex align-items-center gap-1">
                  <MapPin size={15} /> {job.location}
                </span>
                <span className="d-flex align-items-center gap-1">
                  <Briefcase size={15} /> {job.jobType} &bull; {job.experienceLevel}
                </span>
                <span className="d-flex align-items-center gap-1">
                  <IndianRupee size={15} /> {job.salaryMin?.toLocaleString()} -{" "}
                  {job.salaryMax?.toLocaleString()}
                </span>
                <span className="d-flex align-items-center gap-1">
                  <Users size={15} /> {job.vacancyCount} Vacancies &bull;{" "}
                  {job.applicantCount} Applicants
                </span>
                <span className="d-flex align-items-center gap-1">
                  <Calendar size={15} /> Deadline:{" "}
                  {new Date(job.deadline).toLocaleDateString()}
                </span>
              </div>

              <h5 className="fw-bold mb-2">Job Description</h5>
              <p className="text-secondary" style={{ whiteSpace: "pre-line" }}>
                {job.description}
              </p>

              {job.responsibilities && (
                <>
                  <h5 className="fw-bold mt-4 mb-2">Responsibilities</h5>
                  <p className="text-secondary" style={{ whiteSpace: "pre-line" }}>
                    {job.responsibilities}
                  </p>
                </>
              )}

              {job.qualifications && (
                <>
                  <h5 className="fw-bold mt-4 mb-2">Qualifications</h5>
                  <p className="text-secondary" style={{ whiteSpace: "pre-line" }}>
                    {job.qualifications}
                  </p>
                </>
              )}

              <h5 className="fw-bold mt-4 mb-2">Required Skills</h5>
              <div className="d-flex flex-wrap gap-2">
                {(job.requiredSkills || []).map((skill, idx) => (
                  <span key={idx} className="badge bg-primary bg-opacity-10 text-primary px-3 py-2">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Action Sidebar */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-3">Application Actions</h5>

              {user?.role === "candidate" ? (
                <div className="d-grid gap-2">
                  <button
                    type="button"
                    className="btn btn-primary d-flex align-items-center justify-content-center gap-2"
                    disabled={!canApply}
                    onClick={() => setShowApplyModal(true)}
                  >
                    <Send size={16} />
                    {canApply ? "Apply Now" : "Applications Closed"}
                  </button>
                  <button
                    type="button"
                    className={`btn ${
                      isSaved ? "btn-outline-danger" : "btn-outline-secondary"
                    } d-flex align-items-center justify-content-center gap-2`}
                    onClick={handleToggleSave}
                  >
                    <Bookmark size={16} />
                    {isSaved ? "Remove from Saved" : "Save Job"}
                  </button>
                </div>
              ) : !user ? (
                <div className="d-grid">
                  <Link to="/login" className="btn btn-primary">
                    Log In as Candidate to Apply
                  </Link>
                </div>
              ) : (
                <div className="alert alert-info small mb-0">
                  Logged in as <strong>{user.role}</strong>. Only candidate accounts can
                  apply for jobs.
                </div>
              )}

              {user && (
                <button
                  type="button"
                  className="btn btn-link text-danger btn-sm mt-3 p-0 text-decoration-none d-flex align-items-center gap-1"
                  onClick={() => setShowReportModal(true)}
                >
                  <Flag size={14} /> Report this job posting
                </button>
              )}
            </div>
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-2">About {company.name}</h6>
              <p className="text-muted small mb-2">{company.description}</p>
              <div className="small text-muted">
                <div>Industry: {company.industry}</div>
                <div>Location: {company.location}</div>
                {company.website && (
                  <div>
                    Website:{" "}
                    <a href={company.website} target="_blank" rel="noreferrer">
                      {company.website}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <form onSubmit={handleApplySubmit} className="modal-content border-0 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Apply for {job.title}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowApplyModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Resume (PDF)</label>
                  <div className="form-check">
                    <input
                      type="radio"
                      id="useSaved"
                      className="form-check-input"
                      checked={resumeChoice === "saved"}
                      onChange={() => setResumeChoice("saved")}
                    />
                    <label htmlFor="useSaved" className="form-check-label small">
                      Use saved profile resume{" "}
                      {profile?.resume?.originalName
                        ? `(${profile.resume.originalName})`
                        : "(None uploaded yet)"}
                    </label>
                  </div>
                  <div className="form-check mt-1">
                    <input
                      type="radio"
                      id="uploadNew"
                      className="form-check-input"
                      checked={resumeChoice === "new"}
                      onChange={() => setResumeChoice("new")}
                    />
                    <label htmlFor="uploadNew" className="form-check-label small">
                      Upload a new PDF resume for this application
                    </label>
                  </div>

                  {resumeChoice === "new" && (
                    <input
                      type="file"
                      accept="application/pdf"
                      className="form-control form-control-sm mt-2"
                      onChange={(e) => setNewResumeFile(e.target.files[0])}
                    />
                  )}
                </div>

                <div className="mb-2">
                  <label className="form-label fw-semibold small">
                    Cover Letter / Note (Optional)
                  </label>
                  <textarea
                    rows="4"
                    className="form-control"
                    placeholder="Briefly explain why you are a good fit..."
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setShowApplyModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <form onSubmit={handleReportSubmit} className="modal-content border-0 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Report Job Posting</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowReportModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Reason</label>
                  <select
                    className="form-select"
                    required
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                  >
                    <option value="">Select reason</option>
                    <option value="Spam or Fake Job">Spam or Fake Job</option>
                    <option value="Misleading Salary or Details">
                      Misleading Salary or Details
                    </option>
                    <option value="Inappropriate Content">Inappropriate Content</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="mb-2">
                  <label className="form-label small fw-semibold">Additional Details</label>
                  <textarea
                    rows="3"
                    className="form-control"
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Provide details for admin review..."
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setShowReportModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-danger btn-sm">
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetailsPage;
