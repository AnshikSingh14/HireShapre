import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, FileText, Calendar, User, MessageSquare } from "lucide-react";
import api, { getFileUrl } from "../../services/api";
import { fetchJobApplications } from "../../features/applications/applicationSlice";
import { useToast } from "../../context/ToastContext";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";

const STATUS_OPTIONS = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Interview Scheduled",
  "Selected",
  "Rejected",
];

const JobApplicantsPage = () => {
  const { jobId } = useParams();
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { jobApplicants, currentJob, loading } = useSelector(
    (state) => state.applications
  );

  const [filters, setFilters] = useState({
    status: "",
    skill: "",
    minExperience: "",
  });

  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [notesModalApp, setNotesModalApp] = useState(null);
  const [recruiterNotes, setRecruiterNotes] = useState("");
  const [candidateFeedback, setCandidateFeedback] = useState("");

  const [interviewModalApp, setInterviewModalApp] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    roundTitle: "Technical Round 1",
    interviewerName: "",
    interviewerEmail: "",
    date: "",
    time: "10:00 AM",
    interviewType: "Online",
    meetingLink: "",
    notes: "",
  });

  const loadApplicants = () => {
    dispatch(fetchJobApplications({ jobId, params: filters }));
  };

  useEffect(() => {
    loadApplicants();
  }, [jobId, filters]);

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      const { data } = await api.patch(`/applications/${applicationId}/status`, {
        status: newStatus,
      });
      showToast(data.message, "success");
      loadApplicants();
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to update status", "error");
    }
  };

  const openNotesModal = (app) => {
    setNotesModalApp(app);
    setRecruiterNotes(app.recruiterNotes || "");
    setCandidateFeedback(app.candidateFeedback || "");
  };

  const handleSaveNotes = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.patch(`/applications/${notesModalApp._id}/notes`, {
        recruiterNotes,
        candidateFeedback,
      });
      showToast(data.message, "success");
      setNotesModalApp(null);
      loadApplicants();
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to save notes", "error");
    }
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/interviews", {
        applicationId: interviewModalApp._id,
        ...interviewForm,
      });
      showToast(data.message, "success");
      setInterviewModalApp(null);
      loadApplicants();
    } catch (error) {
      showToast(
        error.response?.data?.message || "Failed to schedule interview",
        "error"
      );
    }
  };

  return (
    <div>
      <Link
        to="/recruiter/jobs"
        className="btn btn-link text-decoration-none ps-0 mb-2"
      >
        <ArrowLeft size={16} className="me-1" /> Back to Manage Jobs
      </Link>

      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3">
        <div>
          <h4 className="fw-bold mb-0">
            Applicants {currentJob ? `for "${currentJob.title}"` : ""}
          </h4>
          <small className="text-muted">
            Filter candidates, review profiles/resumes, update status, and schedule interviews.
          </small>
        </div>
      </div>

      {/* Filters */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body row g-2">
          <div className="col-md-4">
            <select
              className="form-select form-select-sm"
              value={filters.status}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, status: e.target.value }))
              }
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Filter by skill (e.g. React)..."
              value={filters.skill}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, skill: e.target.value }))
              }
            />
          </div>
          <div className="col-md-4">
            <input
              type="number"
              min="0"
              className="form-control form-control-sm"
              placeholder="Min experience (years)..."
              value={filters.minExperience}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, minExperience: e.target.value }))
              }
            />
          </div>
        </div>
      </div>

      {loading ? (
        <Loader text="Loading applicants..." />
      ) : jobApplicants.length === 0 ? (
        <EmptyState
          title="No applicants found"
          description="No applications match the current filters for this job."
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {jobApplicants.map((app) => {
            const candidate = app.candidateId || {};
            const profile = app.candidateProfile || {};
            return (
              <div key={app._id} className="card border-0 shadow-sm">
                <div className="card-body">
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <h6 className="fw-bold mb-0">{candidate.name}</h6>
                        <StatusBadge status={app.status} />
                      </div>
                      <div className="text-muted small mb-2">
                        {candidate.email} &bull;{" "}
                        {profile.headline || "Candidate"} &bull;{" "}
                        {profile.totalExperienceYears || 0} yrs exp &bull; Applied{" "}
                        {new Date(app.appliedAt).toLocaleDateString()}
                      </div>
                      <div className="d-flex flex-wrap gap-1">
                        {(profile.skills || []).slice(0, 6).map((s, idx) => (
                          <span key={idx} className="badge bg-light text-dark border">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="d-flex flex-wrap gap-2 align-items-center">
                      <select
                        className="form-select form-select-sm"
                        style={{ width: "auto" }}
                        value={app.status}
                        onChange={(e) =>
                          handleStatusChange(app._id, e.target.value)
                        }
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => setSelectedApplicant(app)}
                      >
                        <User size={14} className="me-1" /> Profile
                      </button>

                      <a
                        href={getFileUrl(app.resume?.fileUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-sm btn-outline-secondary"
                      >
                        <FileText size={14} className="me-1" /> Resume
                      </a>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-info"
                        onClick={() => openNotesModal(app)}
                      >
                        <MessageSquare size={14} className="me-1" /> Notes
                      </button>

                      <button
                        type="button"
                        className="btn btn-sm btn-success"
                        onClick={() => setInterviewModalApp(app)}
                      >
                        <Calendar size={14} className="me-1" /> Schedule Interview
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Candidate Profile Modal */}
      {selectedApplicant && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)", overflowY: "auto" }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  {selectedApplicant.candidateId?.name} - Candidate Profile
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSelectedApplicant(null)}
                ></button>
              </div>
              <div className="modal-body">
                {(() => {
                  const p = selectedApplicant.candidateProfile || {};
                  return (
                    <div className="d-flex flex-column gap-3 small">
                      <div>
                        <strong>Headline:</strong> {p.headline || "N/A"} <br />
                        <strong>Location:</strong> {p.location || "N/A"} &bull;{" "}
                        <strong>Phone:</strong> {p.phone || "N/A"} &bull;{" "}
                        <strong>Experience:</strong> {p.totalExperienceYears || 0} yrs
                      </div>
                      {p.bio && (
                        <div>
                          <strong>Summary:</strong>
                          <p className="mb-0 text-muted">{p.bio}</p>
                        </div>
                      )}
                      {selectedApplicant.coverLetter && (
                        <div className="p-2 bg-light rounded border">
                          <strong>Cover Letter:</strong>
                          <p className="mb-0">{selectedApplicant.coverLetter}</p>
                        </div>
                      )}
                      <div>
                        <strong>Skills:</strong>{" "}
                        {(p.skills || []).join(", ") || "None listed"}
                      </div>
                      <div>
                        <strong>Education:</strong>
                        {(p.education || []).length === 0 ? (
                          <div className="text-muted">None listed</div>
                        ) : (
                          p.education.map((edu, i) => (
                            <div key={i} className="text-muted">
                              {edu.degree} - {edu.institution} ({edu.startYear} -{" "}
                              {edu.endYear})
                            </div>
                          ))
                        )}
                      </div>
                      <div>
                        <strong>Experience:</strong>
                        {(p.experience || []).length === 0 ? (
                          <div className="text-muted">None listed</div>
                        ) : (
                          p.experience.map((exp, i) => (
                            <div key={i} className="text-muted">
                              {exp.jobTitle} at {exp.company} ({exp.startDate} -{" "}
                              {exp.endDate})
                            </div>
                          ))
                        )}
                      </div>
                      <div>
                        <strong>Links:</strong>{" "}
                        {p.profileLinks?.linkedin && (
                          <a
                            href={p.profileLinks.linkedin}
                            target="_blank"
                            rel="noreferrer"
                            className="me-3"
                          >
                            LinkedIn
                          </a>
                        )}
                        {p.profileLinks?.github && (
                          <a
                            href={p.profileLinks.github}
                            target="_blank"
                            rel="noreferrer"
                          >
                            GitHub
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedApplicant(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notes Modal */}
      {notesModalApp && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <form onSubmit={handleSaveNotes} className="modal-content border-0 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  Notes for {notesModalApp.candidateId?.name}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setNotesModalApp(null)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label small fw-semibold">
                    Internal Recruiter Notes (Private)
                  </label>
                  <textarea
                    rows="3"
                    className="form-control"
                    value={recruiterNotes}
                    onChange={(e) => setRecruiterNotes(e.target.value)}
                  />
                </div>
                <div className="mb-2">
                  <label className="form-label small fw-semibold">
                    Candidate Feedback (Visible to Candidate)
                  </label>
                  <textarea
                    rows="2"
                    className="form-control"
                    value={candidateFeedback}
                    onChange={(e) => setCandidateFeedback(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setNotesModalApp(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Notes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Interview Modal */}
      {interviewModalApp && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)", overflowY: "auto" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <form
              onSubmit={handleScheduleInterview}
              className="modal-content border-0 shadow"
            >
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  Schedule Interview - {interviewModalApp.candidateId?.name}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setInterviewModalApp(null)}
                ></button>
              </div>
              <div className="modal-body row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Round Title</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={interviewForm.roundTitle}
                    onChange={(e) =>
                      setInterviewForm({ ...interviewForm, roundTitle: e.target.value })
                    }
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">
                    Interviewer Name
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={interviewForm.interviewerName}
                    onChange={(e) =>
                      setInterviewForm({
                        ...interviewForm,
                        interviewerName: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Date</label>
                  <input
                    type="date"
                    className="form-control"
                    required
                    value={interviewForm.date}
                    onChange={(e) =>
                      setInterviewForm({ ...interviewForm, date: e.target.value })
                    }
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Time</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="e.g. 11:00 AM"
                    value={interviewForm.time}
                    onChange={(e) =>
                      setInterviewForm({ ...interviewForm, time: e.target.value })
                    }
                  />
                </div>
                <div className="col-md-5">
                  <label className="form-label small fw-semibold">Interview Type</label>
                  <select
                    className="form-select"
                    value={interviewForm.interviewType}
                    onChange={(e) =>
                      setInterviewForm({
                        ...interviewForm,
                        interviewType: e.target.value,
                      })
                    }
                  >
                    <option value="Online">Online</option>
                    <option value="In-Person">In-Person</option>
                    <option value="Phone">Phone</option>
                  </select>
                </div>
                <div className="col-md-7">
                  <label className="form-label small fw-semibold">
                    Meeting Link / Location
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="https://meet.google.com/... or Office Room"
                    value={interviewForm.meetingLink}
                    onChange={(e) =>
                      setInterviewForm({
                        ...interviewForm,
                        meetingLink: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">
                    Instructions / Notes
                  </label>
                  <textarea
                    rows="2"
                    className="form-control"
                    value={interviewForm.notes}
                    onChange={(e) =>
                      setInterviewForm({ ...interviewForm, notes: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setInterviewModalApp(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-success btn-sm">
                  Confirm Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobApplicantsPage;
